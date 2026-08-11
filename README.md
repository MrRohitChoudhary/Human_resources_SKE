# Krushn Staff Hub

Act as a Senior Full-Stack Software Engineer, Product Designer, UI/UX Designer, and Supabase Expert.

Develop a clean, lightweight, responsive web application exclusively for Shree Krushn Enterprises.

The application is only for managing employee attendance and salary. Do not build a complete HRMS. Keep the application simple, fast, and easy to use.

Use the uploaded Shree Krushn Enterprises logo, company name, and company contact details throughout the application for branding.

The interface should look professional and modern while remaining simple enough for non-technical users.

Primary Objective

Create a web application where:

The owner can manage employees.
The owner can mark attendance.
The owner can manage salaries.
Employees can log in only to view their own attendance and salary.
Other users cannot edit any data.

This application must be responsive and work perfectly on:

Desktop
Laptop
Tablet
Mobile Browser

No mobile app is required.

Technology

Frontend

HTML
CSS
JavaScript

Backend

Supabase

Authentication

Supabase Authentication

Database

Supabase PostgreSQL

Deployment

The application should be deployable for free using platforms such as Vercel or Netlify for the frontend while Supabase hosts the backend.

Branding

Use everywhere:

Company Name

Shree Krushn Enterprises

Use:

Uploaded Logo
Company Name
Contact Number
Company Email (if available)

The branding should appear in:

Login Page
Dashboard
Navigation Bar
Footer
Login System

Create two roles.

Owner

Full Access

Can:

Add Employee
Edit Employee
Delete Employee
Mark Attendance
Edit Attendance
Update Salary
Add Advance
Mark Salary Paid
View Reports
Employee

Can only:

Login
View their own attendance
View salary details
View pending salary
Logout

Employees must never be able to edit any information.

Dashboard

Keep it simple.

Show:

Total Employees
Present Today
Absent Today
Total Salary Paid This Month
Total Pending Salary

Quick buttons:

Add Employee
Attendance
Salary
Reports
Employee Management

Owner can:

Add Employee

Edit Employee

Delete Employee

Employee Details

Name
Phone Number
Email
Designation
Date of Joining
Monthly Salary
Daily Salary

Nothing more.

Attendance Module

Attendance should be managed using a monthly calendar.

Owner can mark:

Present

Absent

Half Day

Leave

Every attendance record should automatically store:

Date

Status

Remarks (Optional)

Attendance history should be visible.

Salary Module

Each employee should have:

Monthly Salary

Advance

Salary Paid

Pending Salary

Automatically calculate:

Pending Salary = Monthly Salary - Advance - Salary Paid

Allow editing at any time.

Employee View

After login, employees should see:

My Attendance

My Salary

Salary Paid

Pending Salary

Attendance Calendar

Nothing else.

Reports

Owner should be able to view:

Monthly Attendance

Salary Summary

Pending Salary List

Employee-wise Report

Provide:

Export to Excel

Print

Search

Search employees by:

Name

Phone Number

Designation

Database

Use Supabase.

Create only the required tables:

employees

attendance

salary

users

No unnecessary tables.

UI Design

Keep it:

Modern

Minimal

Professional

Fast

Responsive

Easy to use

Use:

White

Dark Blue

Gold Accent

Rounded cards

Modern icons

Professional tables

Responsive forms

Future Ready

Write clean code so future modules can easily be added, such as:

QR Attendance
GPS Attendance
WhatsApp Notifications
Leave Management
Payroll
Mobile App

Do not implement these now.

Deployment

The final application should be deployable free of cost.

Requirements:

Accessible from Laptop
Accessible from Smartphone
Accessible through Browser
No installation required
Secure Login
Cloud Database using Supabase
Deliverables

Generate:

Complete HTML, CSS, and JavaScript code.
Supabase database schema.
SQL table creation scripts.
Authentication setup.
Folder structure.
Deployment guide for Vercel/Netlify with Supabase.
Instructions for transferring the application to the owner's laptop and smartphone.

The application should feel like a simple business tool built specifically for Shree Krushn Enterprises, with a focus on attendance and salary management only. Avoid unnecessary HR features or complexity.
i have also provided supabase api key to use in env file for this project and logo of Shree Krushn Enterprises

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://hr-shreekrushnenterprises.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c1881943-e32e-41d3-a35e-5169a0a94a24).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
