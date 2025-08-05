import ModalAlert from '@/components/settings/ModalAlert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/authContext';

import { useToast } from '@/hooks/use-toast';
import { MrsApi } from '@/utils/MrsApi';
import { useState } from 'react';

function ChangePassword() {
  const { updateAuth, user } = useAuth();
  const { toast } = useToast();
  const [formValues, setFormValues] = useState({
    existingPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!user?._id) throw new Error('User not found');
      if (!formValues.existingPassword || !formValues.newPassword || !formValues.confirmPassword) {
        setError('All fields are required.');
        setLoading(false);
        return;
      }
      if (formValues.newPassword !== formValues.confirmPassword) {
        setError('New passwords do not match.');
        setLoading(false);
        return;
      }
      await MrsApi.updateAccountPassword(
        user._id,
        formValues.existingPassword,
        formValues.newPassword,
      ).then(() => {
        updateAuth();
        setOpen(false);
        setFormValues({ existingPassword: '', newPassword: '', confirmPassword: '' });
        toast({ description: 'Password updated successfully' });
        window.location.reload();
      });
    } catch (err: any) {
      setError(err?.error ?? err?.json?.error ?? err?.message ?? 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  const handleChangeForm = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // try {
    //     //   await MrsApi.login(username, password);
    //     //await MrsApi.putProfile()
    //     //   updateAuth();
    //     //   window.location.reload();
    // } catch (err) {
    //     //   setError("Invalid username or password");
    //     //   setJustLoggedIn(false);
    // }
    setOpen(true);
  };

  return (
    <>
      <div className="w-full md:w-auto max-w-[400px] content-center m-auto block sm:mb-5">
        <Card className="p-[25px] rounded-md">
          <CardHeader className="p-0">
            <CardTitle className="text-slate-900 text-lg font-semibold font-['Inter'] leading-7">
              Password
            </CardTitle>
            <CardDescription className=" text-slate-500 text-sm font-light font-['Inter'] leading-tight">
              Make changes to your account password. Make sure to confirm the email in your inbox.
            </CardDescription>
          </CardHeader>
          <div className="mx-auto w-full border-slate-100 mt-[16px] mb-[16px] border-t"></div>
          <CardContent className="p-0">
            {error && <div className="text-red-500 text-sm mb-2">{error}</div>}
            <Label className="text-sm font-medium leading-tight">Existing*</Label>
            <Input
              name="existingPassword"
              type="password"
              value={formValues.existingPassword}
              onChange={handleChangeForm}
              placeholder="Current password"
              autoFocus
              className="mb-[16px]"
              disabled={loading}
            />

            <Label className="text-sm font-medium leading-tight">New*</Label>
            <Input
              name="newPassword"
              type="password"
              value={formValues.newPassword}
              onChange={handleChangeForm}
              placeholder="New password"
              className="mb-[16px]"
              disabled={loading}
            />

            <Label className="text-sm font-medium leading-tight">Confirm*</Label>
            <Input
              name="confirmPassword"
              type="password"
              value={formValues.confirmPassword}
              onChange={handleChangeForm}
              placeholder="Confirm new password"
              className="mb-[16px]"
              disabled={loading}
            />

            <Button
              className="w-full font-medium bg-gray-100 hover:bg-gray-600 hover:text-white transition-all"
              variant={'ghost'}
              onClick={handleSubmit}
              disabled={
                loading ||
                !formValues.existingPassword ||
                !formValues.newPassword ||
                !formValues.confirmPassword ||
                formValues.newPassword !== formValues.confirmPassword
              }
            >
              {loading ? 'Changing...' : 'Change Password'}
            </Button>
          </CardContent>
        </Card>

        <ModalAlert
          header="Are you sure you want to make changes?"
          content="Make sure all your details are exactly as you want them."
          btnText="Confirm Password Change"
          open={open}
          onOpenChange={setOpen}
          onConfirm={handleConfirm}
        />
      </div>
    </>
  );
}

export default ChangePassword;
