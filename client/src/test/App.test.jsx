import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import HomePage from '../pages/public/HomePage';
import AdmissionsPage from '../pages/public/AdmissionsPage';
import ProtectedRoute from '../components/ProtectedRoute';
import { AuthProvider } from '../context/AuthContext';

beforeEach(() => {
  global.fetch = vi.fn((url) => {
    if (String(url).includes('/auth/me')) {
      return Promise.resolve({
        ok: false,
        status: 401,
        json: async () => ({ error: 'Authentication required.' }),
      });
    }
    if (String(url).includes('/courses')) {
      return Promise.resolve({
        ok: true,
        json: async () => ({
          courses: [
            {
              _id: '507f1f77bcf86cd799439011',
              title: 'Classes 11–12',
              slug: 'classes-11-12',
              category: 'academic',
              description: 'Intermediate coaching across study groups.',
              studyGroups: ['Computer Science', 'Pre-Medical', 'Pre-Engineering', 'Commerce'],
            },
            {
              _id: '507f1f77bcf86cd799439012',
              title: 'Agentic AI',
              slug: 'agentic-ai',
              category: 'professional',
              description: 'Three four-month modules.',
              modules: [
                { title: 'Module 1', duration: '4 Months', description: 'Foundations' },
                { title: 'Module 2', duration: '4 Months', description: 'SDKs' },
                { title: 'Module 3', duration: '4 Months', description: 'Capstone' },
              ],
            },
          ],
        }),
      });
    }
    if (String(url).includes('/admissions')) {
      return Promise.resolve({
        ok: true,
        json: async () => ({
          message: 'Your admission enquiry has been received.',
          referenceCode: 'ENQ-20261216-ABC123',
          enquiry: { studentName: 'Test Student', courseTitleSnapshot: 'Agentic AI' },
        }),
      });
    }
    return Promise.resolve({
      ok: true,
      json: async () => ({ announcements: [], events: [], content: { data: null } }),
    });
  });
});

describe('Frontend Pages & Protected Routes', () => {
  it('renders Home page sections and Agentic AI 3-module pathway', async () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    expect(screen.getByText('Learn Today. Build Your Future.')).toBeInTheDocument();
    expect(screen.getByText(/Agentic AI Programme/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('Classes 11–12')).toBeInTheDocument();
      expect(screen.getByText('Pre-Medical')).toBeInTheDocument();
    });
  });

  it('validates Admissions form inline before allowing submission', async () => {
    render(
      <MemoryRouter>
        <AdmissionsPage />
      </MemoryRouter>
    );

    const submitBtn = screen.getByRole('button', { name: /Submit Admission Enquiry/i });
    fireEvent.click(submitBtn);

    expect(await screen.findByText(/Please enter the student’s full name/i)).toBeInTheDocument();
    expect(screen.getByText(/Please select a class or course/i)).toBeInTheDocument();
    expect(screen.getByText(/Please confirm consent to the privacy notice/i)).toBeInTheDocument();
  });

  it('redirects unauthenticated visitors away from protected Student Portal routes', async () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/student']}>
          <Routes>
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <div>Secret Student Portal</div>
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<div>Login Page</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Login Page')).toBeInTheDocument();
    });
  });
});
