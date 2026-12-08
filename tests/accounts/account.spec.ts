import { expect, test } from '@playwright/test'
import { StatusCodes } from 'http-status-codes'
import { AccountDto } from '../dto/account'

test('get account info with correct id should receive code 200', async ({ request }) => {
  const response = await request.get('https://shop.tl-academy.ee/api/accounts/1', {
    headers: { 'X-API-KEY': 'my-api-key' },
  })

  expect(response.status()).toBe(StatusCodes.OK)

  const responseBody = await response.json()
  console.log('response body:', responseBody)
})

test('create an account and deposit 25.50', async ({ request }) => {
  // Step 1: Create an account
  const response = await request.post('https://shop.tl-academy.ee/api/accounts', {
    headers: { 'X-API-KEY': 'my-api-key' },
    data: new AccountDto('Mark', 'USD'),
  })

  expect(response.status()).toBe(StatusCodes.CREATED)

  const responseBody = await response.json()
  const accountId = responseBody.id
  console.log('account id:', accountId)

  // Step 2: Deposit into the account we just created
  const responseDeposit = await request.post(
    `https://shop.tl-academy.ee/api/accounts/${accountId}/deposit`,
    {
      headers: { 'X-API-KEY': 'my-api-key' },
      data: { amount: 25.5 },
    },
  )

  expect(responseDeposit.status()).toBe(StatusCodes.OK)

  const responseBodyDeposit = await responseDeposit.json()
  console.log('response body:', responseBodyDeposit)
  expect(responseBodyDeposit.balance).toBe(25.5)
})

test('should return the account with the requested ID', async ({ request }) => {
  const response = await request.get('https://shop.tl-academy.ee/api/accounts/1', {
    headers: { 'X-API-KEY': 'my-api-key' },
  })

  expect(response.status()).toBe(StatusCodes.OK)

  const responseBody = await response.json()
  expect(responseBody.id).toBe(1)
})

test('should not return an account with an invalid API key', async ({ request }) => {
  const response = await request.get('https://shop.tl-academy.ee/api/accounts/1', {
    headers: { 'X-API-KEY': 'wrong-key' },
  })

  expect(response.status()).toBe(StatusCodes.UNAUTHORIZED)

  const responseBody = await response.json()
  expect(responseBody.error).toBe('Invalid or missing X-API-KEY')
  expect(responseBody.id).toBeUndefined()
})

test('should return 404 for a nonexistent account', async ({ request }) => {
  const response = await request.get('https://shop.tl-academy.ee/api/accounts/999', {
    headers: { 'X-API-KEY': 'my-api-key' },
  })

  expect(response.status()).toBe(StatusCodes.NOT_FOUND)

  const responseBody = await response.json()
  expect(responseBody.error).toBe('Account not found')
})
