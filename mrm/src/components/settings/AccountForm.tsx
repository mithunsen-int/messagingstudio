import ModalAlert from '@/components/settings/ModalAlert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/authContext';
import { useToast } from '@/hooks/use-toast';
import { MrsApi } from '@/utils/MrsApi';
import axios from 'axios';
import { useEffect, useState } from 'react';
import ProfileImageUpload from '../common/ProfileImageUpload';

function AccountForm({ user }) {
  const [imageFile, setImageFile] = useState<File | null>(null);

  const { updateAuth } = useAuth();
  const { toast } = useToast();
  const [formValues, setFormValues] = useState({
    name: user?.first_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    profilePicture: user?.profilePicture || '',
    newsletterBool: user?.newsletterBool || false,
    mobileMarketingBool: user?.mobileMarketingBool || false,
  });

  useEffect(() => {
    console.log('Initial user:', user);
    if (user && user.firstName) {
      setFormValues({
        name: user.firstName || '',
        email: user.username || '',
        phone: user.phone || '',
        profilePicture: user.profilePicture || '',
        newsletterBool: user.newsletterBool || false,
        mobileMarketingBool: user.mobileMarketingBool || false,
      });
    }
  }, [user]);

  const [open, setOpen] = useState(false);
  const handleConfirm = () => {
    // apply changes…
    setOpen(false);
    MrsApi.updateAccount(
      user?._id,
      formValues.name,
      formValues.email,
      formValues.phone,
      formValues.newsletterBool,
      formValues.mobileMarketingBool,
      formValues.profilePicture,
    ).then(() => {
      updateAuth();
      toast({ description: 'Account updated successfully.' });
      if (user.username !== formValues.email) {
        window.location.reload();
      }
    });
  };

  const uploadImageDisplay = async (file: File): Promise<string> => {
    try {
      console.log('Uploading image:', file);

      const formData = new FormData();
      formData.append('file', file);

      const client = axios.create({
        baseURL: MrsApi.baseUrl,
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: 'application/json, text/plain, */*',
        },
        withCredentials: true, // Enable sending cookies
      });
      const response = await client.post('/upload', formData);
      setFormValues((prev) => ({ ...prev, profilePicture: response.data.url }));

      return Promise.resolve('');
    } catch (error) {
      console.log(error);
      return Promise.reject(error);
    }
  };

  const handleChangeForm = (e) => {
    const { name, type, value } = e.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCheckboxChange = (name, checked) => {
    setFormValues((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // try {
    //     // await MrsApi.updateProfile(formValues);
    //     // updateAuth();
    //     // window.location.reload();
    // } catch (err) {
    //     console.error(err);
    // }

    setOpen(true);
  };

  return (
    <div className="w-full md:w-auto max-w-[400px] m-auto block sm:mb-5">
      <Card className="p-[25px] rounded-md">
        <CardHeader className="p-0">
          <CardTitle className="text-slate-900 text-lg font-semibold leading-7">Account</CardTitle>
          <CardDescription className="text-slate-500 text-sm font-light leading-tight">
            Make changes to your account details. Click save when you're done to keep them.
          </CardDescription>
        </CardHeader>

        <div className="mx-auto w-full border-slate-100 mt-[16px] mb-[16px] border-t" />

        <CardContent className="p-0 space-y-[16px]">
          <div>
            <Label className="text-sm font-medium">Profile*</Label>
            {/* // profile picture upload feature */}
            <div className="flex items-center gap-4 mt-2">
              <ProfileImageUpload
                fileType=".png,.jpg,.jpeg"
                className="w-[60px] h-[60px]"
                placeHolder=""
                selectedFile={imageFile}
                uploadedUrl={formValues.profilePicture}
                onFileSelect={(file: File) => {
                  setImageFile(file);
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setFormValues((prev) => ({
                      ...prev,
                      profilePicture: reader.result as string,
                    }));
                  };
                  reader.readAsDataURL(file);
                }}
                onClear={() => {
                  setImageFile(null);
                  setFormValues((prev) => ({ ...prev, profilePicture: '' }));
                }}
                instantUpload={true}
                onUpload={uploadImageDisplay}
              />
            </div>
          </div>
          <div>
            <Label className="text-sm font-medium">Name*</Label>
            <Input
              name="name"
              type="text"
              value={formValues.name}
              onChange={handleChangeForm}
              placeholder="Your full name"
            />
          </div>

          <div>
            <Label className="text-sm font-medium">Email*</Label>
            <Input
              name="email"
              type="email"
              value={formValues.email}
              onChange={handleChangeForm}
              placeholder="you@example.com"
            />
          </div>

          <div>
            <Label className="text-sm font-medium">Phone*</Label>
            <Input
              name="phone"
              type="tel"
              value={formValues.phone}
              onChange={handleChangeForm}
              placeholder="(123) 456-7890"
            />
          </div>

          <div className="flex flex-col">
            <Label className="text-sm font-medium mb-[1.3px]">Newsletter*</Label>
            <div className="flex justify-start items-center mb-[6px] gap-2">
              <Checkbox
                id="newsletterBool"
                checked={formValues.newsletterBool}
                onCheckedChange={(checked) => handleCheckboxChange('newsletterBool', checked)}
                className="border-black data-[state=checked]:bg-black data-[state=checked]:border-black"
              />
              <Label htmlFor="newsletterBool" className="text-sm cursor-pointer">
                Opt-in to receive newsletter marketing
              </Label>
            </div>
          </div>

          <div className="flex flex-col">
            <Label className="text-sm font-medium mb-[1.3px]">Mobile Marketing*</Label>
            <div className="flex justify-start items-center mb-[6px] gap-2">
              <Checkbox
                id="mobileMarketingBool"
                checked={formValues.mobileMarketingBool}
                onCheckedChange={(checked) => handleCheckboxChange('mobileMarketingBool', checked)}
                className="border-black data-[state=checked]:bg-black data-[state=checked]:border-black cursor-pointer"
              />
              <Label htmlFor="mobileMarketingBool" className="text-sm cursor-pointer">
                Opt-in to receive mobile marketing
              </Label>
            </div>
          </div>
          <Button
            className="w-full font-medium  hover:bg-gray-600 hover:text-white transition-all"
            variant="default"
            onClick={handleSubmit}
          >
            Save Changes
          </Button>
        </CardContent>
      </Card>

      <ModalAlert
        header="Are you sure you want to make changes?"
        content="Make sure all your details are exactly as you want them."
        btnText="Confirm Changes"
        open={open}
        onOpenChange={setOpen}
        onConfirm={handleConfirm}
      />
    </div>
  );
}

export default AccountForm;
