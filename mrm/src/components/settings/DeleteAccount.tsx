import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/authContext';
import { useToast } from '@/hooks/use-toast';
import { MrsApi } from '@/utils/MrsApi';
import { useState } from 'react';
import DialogBox from './DialogBox';

function DeleteAccount() {
  const { updateAuth, user } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!user?._id) throw new Error('User not found');
      await MrsApi.deleteAccount(user._id);
      toast({ description: 'Account deleted successfully' });
      // Optionally, log out and redirect
      window.location.href = '/login';
    } catch (err: any) {
      setError(err?.error ?? err?.json?.error ?? err?.message ?? 'Failed to delete account');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setOpen(true);
  };

  return (
    <>
      <div className="w-full md:w-auto max-w-[400px] content-center m-auto block sm:mb-5">
        <Card className="p-[25px] rounded-md  !gap-2">
          <CardHeader className="p-0">
            <CardTitle className="text-slate-900 text-lg font-semibold font-['Inter'] leading-7">
              Delete Account
            </CardTitle>
            <CardDescription className="text-slate-500 text-sm font-light font-['Inter'] leading-tight">
              Are you sure you want to delete your account? This cannot be undone.
            </CardDescription>
          </CardHeader>
          <div className="mx-auto w-full border-[1px] border-slate-100 mt-[16px] mb-[16px]"></div>
          <CardContent className="p-0 ">
            {error && <div className="text-red-500 text-sm mb-2">{error}</div>}
            <Button
              className="w-full font-medium bg-gray-100 hover:bg-gray-600 hover:text-white transition-all"
              variant={'ghost'}
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? 'Deleting...' : 'Delete Account'}
            </Button>
          </CardContent>
        </Card>

        <DialogBox
          header="Delete Account"
          content="Are you sure you want to delete your account?"
          btnText="Confirm Changes"
          open={open}
          onOpenChange={setOpen}
          onConfirm={handleConfirm}
        />
      </div>
    </>
  );
}

export default DeleteAccount;
