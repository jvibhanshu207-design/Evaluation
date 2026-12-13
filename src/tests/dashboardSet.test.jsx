import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import StatCard from '../components/common/StatCard';
import ProgressBar from '../components/common/ProgressBar';
import ToastNotification from '../components/common/ToastNotification';
import QRCodeDisplay from '../components/qr/QRCodeDisplay';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import CoursesPage from '../pages/CoursesPage';
import SignupPage from '../pages/SignupPage';
import { ThemeProvider } from '../context/ThemeContext';
import { LanguageProvider } from '../context/LanguageContext';
import { ToastProvider } from '../context/ToastContext';
import { AuthProvider } from '../context/AuthContext';
import { CourseProvider } from '../context/CourseContext';
import { CartProvider } from '../context/CartContext';

function renderWithProviders(ui, { route = '/' } = {}) {
  return render(
    <ThemeProvider>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <CourseProvider>
              <CartProvider>
                <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
              </CartProvider>
            </CourseProvider>
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

describe('Tested Dashboard Component Set (UI & Integration Tests)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('StatCard renders title, metric value, circular progress, and badge', () => {
    render(
      <StatCard
        title="Overall Progress"
        value="82%"
        subtext="9 / 11 lessons done"
        isCircular={true}
        circularProgress={82}
        badge="On Track"
        badgeType="positive"
      />
    );

    expect(screen.getByText('Overall Progress')).toBeInTheDocument();
    expect(screen.getAllByText('82%').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('On Track')).toBeInTheDocument();
  });

  test('ProgressBar clamps progress percentage between 0 and 100', () => {
    render(<ProgressBar progress={140} showLabel={true} />);
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  test('ToastNotification renders messages and triggers dismiss callback', () => {
    const onDismiss = jest.fn();
    render(
      <ToastNotification
        toasts={[{ id: 't1', title: 'Saved', message: 'Course updated', type: 'success' }]}
        onDismiss={onDismiss}
      />
    );

    expect(screen.getByText('Saved')).toBeInTheDocument();
    expect(screen.getByText('Course updated')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Dismiss notification'));
    expect(onDismiss).toHaveBeenCalledWith('t1');
  });

  test('QRCodeDisplay renders scannable SVG and manual code label', () => {
    render(
      <QRCodeDisplay
        value="LEARNSPHERE|ATT|ATT-JAVA-2026|java-programming"
        codeLabel="ATT-JAVA-2026"
        title="Java Live Session"
        isActive={true}
      />
    );

    expect(screen.getByRole('img', { name: /QR Code for Java Live Session/i })).toBeInTheDocument();
    expect(screen.getByText('ATT-JAVA-2026')).toBeInTheDocument();
    expect(screen.getByText('Active QR')).toBeInTheDocument();
  });

  test('ProtectedRoute denies student access to admin-only content', () => {
    localStorage.setItem(
      'learnsphere_user',
      JSON.stringify({ id: 'u1', name: 'Vibhanshu', role: 'student' })
    );

    renderWithProviders(
      <ProtectedRoute allowedRoles={['admin']}>
        <div>Admin Secret Panel</div>
      </ProtectedRoute>
    );

    expect(screen.queryByText('Admin Secret Panel')).not.toBeInTheDocument();
    expect(screen.getByText('Portal Access Denied')).toBeInTheDocument();
  });

  test('CoursesPage supports sorting and pagination controls', () => {
    renderWithProviders(<CoursesPage />);

    expect(screen.getByText('Explore All Courses')).toBeInTheDocument();
    expect(screen.getByText(/Page/i)).toBeInTheDocument();

    const sortSelect = screen.getByLabelText('Sort courses');
    fireEvent.change(sortSelect, { target: { value: 'title' } });
    expect(sortSelect.value).toBe('title');

    const nextBtn = screen.getByRole('button', { name: /Next/i });
    fireEvent.click(nextBtn);
    expect(screen.getByText(/Page/i)).toHaveTextContent('Page 2');
  });

  test('SignupPage displays validation feedback on invalid submit', () => {
    renderWithProviders(<SignupPage />);

    fireEvent.click(screen.getByRole('button', { name: /Complete Registration/i }));

    expect(screen.getByText(/Full name must be at least 3 characters/i)).toBeInTheDocument();
    expect(screen.getByText(/Please enter a valid university or personal email/i)).toBeInTheDocument();
  });
});
