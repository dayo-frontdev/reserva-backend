# Introduction

Reserva is an appointmentbase platform that help "personal care & beauty, healthcare, professional services etc." manage, track and structure booking and businesses operation to eliminate repeatative conversation, maximize productivity and track earning.

## Problem

- Repeatative daily negotiation on each business transaction.
- Overwhelmed messages on a good business day.
- No structure in place to track available time slot.
- No earning track.
- Manual appointment reminder.

## Solution

- By creating a customize landing page a client can walk through to overview business details and see their available services.
- Each client filed and booked their appointment/services without having to wait for message response
- A booked slot become unavailable, and client are properly qeued according to their session
- Record, evaluate earning and monthly performance.
- Client get an automatic email reminding them an hour to their appointment session.

# Specifications And Requirments

### Functional:

- Business should be able create and have an account.
- Businesses should be able to create and manage more than one account.
- Client Should be able to review and edit their booking session with or without creating an account.
- Client should get a confirmation email after successful booking.
- Business should be able to view client Already booked and client that stopped half way.
- Client and businesses should be to create support ticket.
- Businesses should perform kyc before getting a page link.
- Businesses can request for verified badge.
- Client should get an email notification updates.

### Non-Functional:

-

### Requirement

- Nodejs
- Express
- PostgreSQL + DrizzleOrm
- TypeScript

### Database Tables

- Users: id, username, email, password, status, createdAt, updatedAt
- Profile: id, userId, firstName, lastName, phone, updatedAt
- Business Details: id, profileId, businessName, category, verified
- Addresses: id, businessId, street, city, state, country
- Availability Settings: id, businessId, day, isOpen, slotDuration, openTime, closeTime
- Services: id, businessId, serviceName, price, description
- Bookings: id, businessId, serviceId, clientName, clientPhone, clientEmail, title, note, dateTime, reference, updatedAt
