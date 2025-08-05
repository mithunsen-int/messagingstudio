import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/contexts/authContext';
import { MrsApi } from '@/utils/MrsApi';
import { CreditCard, LayoutList, LineChart, LogOut, Settings, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import UpdateProfileDialog from './UpdateProfileDialog';

export default function AccountDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [updateProfileDailogOpen, setUpdateProfileDialogOpen] = useState(false);

  const navigate = useNavigate();
  const { updateAuth } = useAuth();

  const profileClick = () => {
    setUpdateProfileDialogOpen(true);
    setIsOpen(false);
  };

  const handleLogout = () => {
    MrsApi.logout()
      .then((resp) => {
        updateAuth();
        navigate('/login');
      })
      .catch((err) => console.log(err));
  };

  const handleBilling = () => {
    navigate('/billing');
  };

  const handleSettings = () => {
    navigate('/settings');
  };

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Alt+A to toggle the menu
      if (e.altKey && e.key === 'a') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }

      // Handle shortcuts when menu is open
      if (isOpen) {
        switch (e.key) {
          case 'p': // Profile
            if (e.metaKey && e.shiftKey) {
              e.preventDefault();
              setUpdateProfileDialogOpen(true);
              setIsOpen(false);
            }
            break;
          case 'b': // Billing
            if (e.metaKey) {
              e.preventDefault();
              console.log('Navigate to Billing');
              setIsOpen(false);
            }
            break;
          case 's': // Settings
            if (e.metaKey) {
              e.preventDefault();
              console.log('Navigate to Settings');
              setIsOpen(false);
            }
            break;
          case 'q': // Log out
            if (e.metaKey && e.shiftKey) {
              e.preventDefault();
              handleLogout();
              setIsOpen(false);
            }
            break;
          case 'Escape':
            e.preventDefault();
            setIsOpen(false);
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <div className="justify-end inline-flex items-center gap-[5px] pr-0">
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <div
            className={`relative p-2 cursor-pointer rounded-[5px]  ${
              isOpen ? 'bg-[#F8FAFC]' : 'hover:bg-[#F8FAFC]'
            }`}
          >
            <User className="h-6 w-6" />
          </div>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          className="w-64 border-gray-200 rounded-md border border-border shadow-md"
          align="end"
        >
          <div className="font-medium text-lg p-2 mb-1 text-popover-foreground font-inter leading-5">
            My Account
          </div>
          <DropdownMenuSeparator />

          <DropdownMenuItem
            className="flex items-center py-2 cursor-pointer"
            onClick={() => {
              navigate('/brand');
              setIsOpen(false);
            }}
          >
            <LayoutList className="mr-2 h-4 w-4" />
            <span className="flex-1">Brands & Agents</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            className="flex items-center py-2 cursor-pointer"
            onClick={() => {
              navigate('/analytics');
              setIsOpen(false);
            }}
          >
            <LineChart className="mr-2 h-4 w-4" />
            <span className="flex-1">Analytics</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            className="flex items-center py-2 cursor-pointer"
            onClick={handleBilling}
          >
            <CreditCard className="mr-2 h-4 w-4" />
            <span className="flex-1">Billing</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            className="flex items-center py-2 cursor-pointer"
            onClick={handleSettings}
          >
            <Settings className="mr-2 h-4 w-4" />
            <span className="flex-1">Settings</span>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            className="flex items-center py-2 cursor-pointer"
            onClick={handleLogout}
          >
            <LogOut className="mr-2 h-4 w-4" />
            <span className="flex-1">Log out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {updateProfileDailogOpen && (
        <UpdateProfileDialog open={updateProfileDailogOpen} setOpen={setUpdateProfileDialogOpen} />
      )}
    </div>
  );
}
