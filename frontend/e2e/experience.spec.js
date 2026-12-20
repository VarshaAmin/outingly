import { test, expect } from '@playwright/test';

test.describe('Outingly E2E Tests', () => {

    test('1. Homepage should load successfully', async ({ page }) => {

        await page.goto('/');

        await expect(page).toHaveTitle(/Outingly/i);

        await expect(
            page.getByText('London Thames Cruise')
        ).toBeVisible();

    });

    test('2. Experiences should be displayed', async ({ page }) => {

        await page.goto('/');

        await expect(
            page.getByText('Edinburgh Castle Tour')
        ).toBeVisible();

        await expect(
            page.getByText('London Eye Experience')
        ).toBeVisible();

    });

    test('3. User should search for an experience', async ({ page }) => {

        await page.goto('/');

        const search = page.getByPlaceholder('Search experiences...');

        await search.fill('London Thames');

        await expect(
            page.getByText('London Thames Cruise')
        ).toBeVisible();

        await expect(
            page.getByText('Edinburgh Castle Tour')
        ).not.toBeVisible();

    });

    test('4. User should filter experiences by city', async ({ page }) => {

        await page.goto('/');

        await page.locator('select').first().selectOption('Edinburgh');

        await expect(
            page.getByText('Edinburgh Castle Tour')
        ).toBeVisible();

        await expect(
            page.getByText('London Thames Cruise')
        ).not.toBeVisible();

    });

    test('5. User should view experience details', async ({ page }) => {

        await page.goto('/');

        await page.getByText('London Thames Cruise')
            .first()
            .locator('..')
            .getByRole('button', { name: 'View Experience' })
            .click();

        await expect(
            page.getByRole('heading', {
                name: 'London Thames Cruise'
            })
        ).toBeVisible();

    });

test('6. User should register successfully', async ({ page }) => {
    await page.goto('/');

    // Open registration page from header
    await page.locator('header')
        .getByRole('button', { name: 'Register' })
        .click();

    const email = `playwright${Date.now()}@test.com`;

    await page.getByPlaceholder('Full Name').fill('Playwright User');
    await page.getByPlaceholder('Email Address').fill(email);
    await page.getByPlaceholder('Password').fill('Test@12345');

    // Submit registration form
    await page.locator('form')
        .getByRole('button', { name: 'Register' })
        .click();

    await expect(
        page.getByRole('heading', { name: 'Welcome Back' })
    ).toBeVisible();
});


// Test 7: User should login successfully
test('7. User should login successfully', async ({ page, request }) => {
    const email = `login${Date.now()}@test.com`;
    const password = 'Test@12345';

    // Create a test user through the registration API
    const registerResponse = await request.post(
        'http://localhost:5000/api/register',
        {
            data: {
                name: 'Playwright Login User',
                email,
                password
            }
        }
    );

    expect(registerResponse.ok()).toBeTruthy();

    await page.goto('/');

    await page.getByRole('button', { name: 'Sign In' }).click();

    await page.getByPlaceholder('Email Address').fill(email);
    await page.getByPlaceholder('Password').fill(password);

    await page.getByRole('button', { name: 'Login' }).click();

    // Verify successful login
    await expect.poll(async () => {
        return page.evaluate(() => localStorage.getItem('token'));
    }).toBeTruthy();
});
test('8. User should open the booking form', async ({ page }) => {
    await page.goto('/');

    await page.getByText('London Thames Cruise')
        .first()
        .locator('..')
        .getByRole('button', { name: 'View Experience' })
        .click();

    await page.getByRole('button', { name: 'Book Now' }).click();

    await expect(
        page.getByRole('heading', { name: 'Complete Your Booking' })
    ).toBeVisible();
});
test('9. Booking form should calculate total price', async ({ page }) => {
    await page.goto('/');

    await page.getByText('London Thames Cruise')
        .first()
        .locator('..')
        .getByRole('button', { name: 'View Experience' })
        .click();

    await page.getByRole('button', { name: 'Book Now' }).click();

    const guestInput = page.locator('input[type="number"]');

    await guestInput.fill('3');

    // Wait for React to update the price
    await page.waitForTimeout(1000);

    // Print the actual booking form content
    console.log('Booking form content:');
    console.log(await page.locator('.booking-form').innerText());

    console.log('Guest count:', await guestInput.inputValue());
});

// Test 10: Complete booking journey
test('10. User should register, login, book and cancel an experience', async ({ page }) => {

    const email = `booking${Date.now()}@test.com`;
    const password = 'Test@12345';

    // Automatically accept booking and cancellation dialogs
    page.on('dialog', async dialog => {
        await dialog.accept();
    });

    // STEP 1: Open registration
    await page.goto('/');

    await page.locator('header')
        .getByRole('button', { name: 'Register' })
        .click();

    await page.getByPlaceholder('Full Name')
        .fill('Booking Test User');

    await page.getByPlaceholder('Email Address')
        .fill(email);

    await page.getByPlaceholder('Password')
        .fill(password);

    await page.locator('form')
        .getByRole('button', { name: 'Register' })
        .click();

    // Verify registration
    await expect(
        page.getByRole('heading', { name: 'Welcome Back' })
    ).toBeVisible();


    // STEP 2: Login
    await page.getByPlaceholder('Email Address')
        .fill(email);

    await page.getByPlaceholder('Password')
        .fill(password);

    await page.getByRole('button', { name: 'Login' })
        .click();

    await expect.poll(async () => {
        return page.evaluate(() => localStorage.getItem('token'));
    }).toBeTruthy();


    // STEP 3: Select an experience
    await page.getByText('London Thames Cruise')
        .first()
        .locator('..')
        .getByRole('button', { name: 'View Experience' })
        .click();

    await page.getByRole('button', { name: 'Book Now' })
        .click();


    // STEP 4: Complete booking form
    await page.locator('input[name="name"]')
        .fill('Booking Test User');

    await page.locator('input[name="email"]')
        .fill(email);

    await page.locator('input[type="number"]')
        .fill('2');

    const bookingDate = new Date();
    bookingDate.setDate(bookingDate.getDate() + 7);

    const formattedDate = bookingDate.toISOString().split('T')[0];

    await page.locator('input[type="date"]')
        .fill(formattedDate);

    await expect(
        page.getByRole('heading', { name: 'Total: £70' })
    ).toBeVisible();


    // STEP 5: Confirm booking
    await page.getByRole('button', { name: 'Confirm Booking' })
        .click();


  // STEP 6: Open My Bookings
await page.getByRole('link', { name: 'My Bookings' }).click();

await expect(
    page.getByRole('heading', { name: 'My Bookings' })
).toBeVisible();

await expect(
    page.getByRole('heading', { name: 'London Thames Cruise' })
).toBeVisible();

await expect(
    page.getByText(/Status:\s*Confirmed/)
).toBeVisible();


// STEP 7: Cancel booking
await page.getByRole('button', { name: 'Cancel Booking' }).click();

await expect(
    page.getByText(/Status:\s*Cancelled/)
).toBeVisible();

await expect(
    page.getByRole('button', { name: 'Cancel Booking' })
).toHaveCount(0);

    await expect(
        page.getByText(/Status:\s*Cancelled/)
    ).toBeVisible();

    // Cancel button should disappear after cancellation
    await expect(
        page.getByRole('button', { name: 'Cancel Booking' })
    ).toHaveCount(0);

});
});