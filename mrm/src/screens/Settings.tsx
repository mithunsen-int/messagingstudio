import Heading1 from '@/components/common/Heading1';
import AccountForm from '@/components/settings/AccountForm';
import ChangePassword from '@/components/settings/ChangePassword';
import DeleteAccount from '@/components/settings/DeleteAccount';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/contexts/authContext';
import { MrsApi } from '@/utils/MrsApi';
import { useState } from 'react';
import { redirect } from 'react-router-dom';

interface LoginFormProps {
  onLogin: (token: string) => void;
}

export default function Settings() {
  const [formValues, setFormValues] = useState({
    existingPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [justLoggedIn, setJustLoggedIn] = useState(false);
  const { updateAuth, user } = useAuth();

  console.log('Settings user:', user);

  const handleChangeForm = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await MrsApi.login(username, password);
      //await MrsApi.putProfile()
      updateAuth();
      window.location.reload();
    } catch (err) {
      setError('Invalid username or password');
      setJustLoggedIn(false);
    }
  };

  return (
    <>
      <Heading1 type="settings" />
      <Separator className="mb-[20px] mt-[5px]" />
      <div className="flex flex-col md:flex-row md:gap-x-6">
        <div className="md:w-1/2">
          <AccountForm user={user} />
        </div>
        <div className="md:w-1/2 flex flex-col gap-y-6 mt-6 md:mt-0">
          <div>
            <ChangePassword />
          </div>
          <div>
            <DeleteAccount />
          </div>
        </div>
      </div>
    </>
  );
}

export async function loader({ params }: { params: any }) {
  const loggedIn = MrsApi.isAuth();
  if (!loggedIn) {
    console.log('User is not logged in');
    return redirect('/');
  }
  const profile = await MrsApi.getUser();
  return profile;
}
