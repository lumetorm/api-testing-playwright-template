import { StatusCodes } from 'http-status-codes'
import { expect, test } from '@playwright/test'
import { ProductDto } from '../dto/product-dto'

const productsUrl = 'https://shop.tl-academy.ee/api/products'

test('get product with correct id should receive code 200', async ({ request }) => {
  const response = await request.get(`${productsUrl}/1`)
  expect(response.status()).toBe(StatusCodes.OK)
})

test('get nonexisting product should receive code 404', async ({ request }) => {
  const response = await request.get(`${productsUrl}/99`)
  expect(response.status()).toBe(StatusCodes.NOT_FOUND)
})

test('get product with invalid id should receive code 400', async ({ request }) => {
  const response = await request.get(`${productsUrl}/abc`)
  expect(response.status()).toBe(StatusCodes.BAD_REQUEST)
})

test('post product with correct data should receive code 201', async ({ request }) => {
  const requestBody = {
    name: 'Orange',
    category: 'Fruit',
    price: 2.39,
    quantity: 10,
  }

  const response = await request.post(productsUrl, { data: requestBody })
  expect(response.status()).toBe(StatusCodes.CREATED)

  const responseBody = await response.json()
  expect(typeof responseBody.name).toBe('string')
  expect(typeof responseBody.price).toBe('number')
})

test('fail to create product with empty name should receive code 400', async ({ request }) => {
  const requestBody = new ProductDto('', 'Fruit', 2.39, 25)

  const response = await request.post(productsUrl, { data: requestBody })
  expect(response.status()).toBe(StatusCodes.BAD_REQUEST)
})

test('post product with correct mandatory data and quantity should receive code 201', async ({
  request,
}) => {
  const requestBody = new ProductDto('Kiwi', 'Fruit', 2.39, 25)

  const response = await request.post(productsUrl, { data: requestBody })
  expect(response.status()).toBe(StatusCodes.CREATED)

  const responseBody = await response.json()
  expect(responseBody.quantity).toBe(25)
  expect(responseBody.available).toBeTruthy()
})

test('failed to create product with missing mandatory name should receive code 400', async ({
  request,
}) => {
  const requestBody = {
    category: 'Fruit',
    price: 2.39,
  }

  const response = await request.post(productsUrl, { data: requestBody })
  expect(response.status()).toBe(StatusCodes.BAD_REQUEST)
})
