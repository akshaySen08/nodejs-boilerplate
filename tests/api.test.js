import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import request from 'supertest'

let db
let api

before(async () => {
    db = await MongoMemoryServer.create()
    // set before the app is imported, because env.js reads these once
    Object.assign(process.env, { NODE_ENV: 'test', MONGO_URI: db.getUri(), JWT_SECRET: 'test-secret' })

    const { app } = await import('../src/app.js')
    const { connectDb } = await import('../src/config/db.js')
    await connectDb()
    await mongoose.model('User').init() // build the unique email index
    api = request(app)
})

after(async () => {
    await mongoose.disconnect()
    await db?.stop()
})

const register = async (name) => {
    const res = await api.post('/api/users').send({ name, email: `${name}@example.com`, password: 'password123' })
    assert.equal(res.status, 201)
    return { Authorization: `Bearer ${res.body.data.token}` }
}

describe('users', () => {
    test('register, log in and read the profile', async () => {
        await register('alice')
        const login = await api.post('/api/users/login').send({ email: 'ALICE@example.com', password: 'password123' })
        assert.equal(login.status, 200)

        const me = await api.get('/api/users/me').set('Authorization', `Bearer ${login.body.data.token}`)
        assert.equal(me.body.data.email, 'alice@example.com')
        assert.equal(me.body.data.password, undefined)
    })

    test('rejects bad input, duplicates and wrong credentials', async () => {
        const invalid = await api.post('/api/users').send({ email: 'nope', password: '1' })
        assert.equal(invalid.status, 400)
        assert.deepEqual(invalid.body.errors.map((e) => e.field).sort(), ['email', 'name', 'password'])

        await register('dave')
        const duplicate = await api
            .post('/api/users')
            .send({ name: 'dave', email: 'dave@example.com', password: 'password123' })
        assert.equal(duplicate.status, 409)

        const injection = await api.post('/api/users/login').send({ email: { $ne: null }, password: 'x' })
        assert.equal(injection.status, 400)

        const wrong = await api.post('/api/users/login').send({ email: 'dave@example.com', password: 'wrong' })
        assert.equal(wrong.status, 401)

        assert.equal((await api.get('/api/users/me')).status, 401)
        assert.equal((await api.get('/api/users/me').set('Authorization', 'Bearer junk')).status, 401)
    })
})

const resources = {
    goals: { valid: { text: 'Ship it' }, change: { text: 'Shipped' } },
    recipes: {
        valid: { description: 'Toast', imagePath: 'toast.png', ingredients: [{ name: 'bread', amount: 2 }] },
        change: { description: 'French toast' },
    },
}

for (const [name, { valid, change }] of Object.entries(resources)) {
    describe(name, () => {
        test('only the owner can read, change or delete', async () => {
            const owner = await register(`${name}-owner`)
            const other = await register(`${name}-other`)

            const created = await api.post(`/api/${name}`).set(owner).send(valid)
            assert.equal(created.status, 201)
            const url = `/api/${name}/${created.body.data._id}`

            assert.equal((await api.get(`/api/${name}`).set(other)).body.data.length, 0)
            assert.equal((await api.get(url).set(other)).status, 404)
            assert.equal((await api.patch(url).set(other).send(change)).status, 404)
            assert.equal((await api.delete(url).set(other)).status, 404)

            // a user id in the body is ignored, so ownership cannot be moved
            const updated = await api.patch(url).set(owner).send({ ...change, user: '0'.repeat(24) })
            assert.equal(updated.status, 200)
            assert.equal(updated.body.data.user, created.body.data.user)

            assert.equal((await api.delete(url).set(owner)).status, 200)
            assert.equal((await api.get(url).set(owner)).status, 404)
        })

        test('validates the body and the id', async () => {
            const user = await register(`${name}-validation`)

            assert.equal((await api.post(`/api/${name}`).set(user).send({})).status, 400)
            assert.equal((await api.post(`/api/${name}`).set(user)).status, 400)
            assert.equal((await api.patch(`/api/${name}/${'0'.repeat(24)}`).set(user).send({})).status, 400)
            assert.equal((await api.get(`/api/${name}/nope`).set(user)).status, 400)
        })
    })
}

test('creates several recipes at once', async () => {
    const user = await register('bulk')
    const res = await api.post('/api/recipes').set(user).send([resources.recipes.valid, resources.recipes.valid])

    assert.equal(res.status, 201)
    assert.equal(res.body.data.length, 2)
})

test('unknown routes and malformed JSON return JSON errors', async () => {
    assert.equal((await api.get('/api/nope')).body.success, false)

    const res = await api.post('/api/users/login').set('Content-Type', 'application/json').send('{')
    assert.equal(res.status, 400)
})
