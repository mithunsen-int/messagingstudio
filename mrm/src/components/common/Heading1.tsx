import { useAuth } from '@/contexts/authContext';
import { BarChart2, LayoutDashboard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/button';

type Heading1Props = {
  type?: 'home' | 'analytics' | 'brand-dashboard' | 'billing' | 'settings';
};

const Heading1 = ({ type = 'home' }: Heading1Props) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const getTitle = () => {
    if (type === 'analytics') return 'Analytics';
    if (type === 'brand-dashboard') return 'Brand & Agents IDs';
    if (type === 'settings') return 'Settings';
    if (type === 'billing') return 'Billing';
    const name = user?.first_name || user?.email || 'User';
    return `Welcome, ${name}`;
  };
  const title = getTitle();

  return (
    <div className="flex justify-between items-center mb-[15px]">
      <div className="text-black font-inter text-[30px] not-italic font-semibold leading-[36px] tracking-[-0.225px]">
        {title}
      </div>

      {type === 'home' && (
        <Button
          className="flex items-center px-4 py-2 space-x-2 bg-gray-100"
          variant="secondary"
          onClick={() => navigate('/analytics')}
        >
          Analytics
          <BarChart2 className="h-5 w-5" />
        </Button>
      )}

      {(type === 'brand-dashboard' || type === 'billing' || type === 'settings' || type === 'analytics' )&& (
        <Button
          className="flex items-center px-4 py-2 space-x-2 bg-gray-100"
          variant="secondary"
          onClick={() => navigate('/')}
        >
          Dashboard
          <LayoutDashboard className="h-5 w-5" />
        </Button>
      )}
    </div>
  );
};

export default Heading1;
