
import { useEffect } from 'react';
import { useAuthStore } from '@/lib/auth-store';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/layout/Header';
import TranslatorForm from '@/components/translator/TranslatorForm';
import { Toaster } from '@/components/ui/toaster';

const Index = () => {
  const { user, initialized } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (initialized && !user) {
      navigate('/login');
    }
  }, [user, initialized, navigate]);

  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              GeneSYNC Translator
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Translator Indonesia ⇄ Jepang dengan AI dan Fitur Premium
            </p>
          </div>
          <TranslatorForm />
        </div>
      </main>
      <Toaster />
    </div>
  );
};

export default Index;
