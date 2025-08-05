import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs.tsx";
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from "./ui/card";
import { Label } from "@/components/ui/label.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Button } from "@/components/ui/button.tsx";
import { UserIcon } from "lucide-react";
import { MrsApiUser, User } from "@/utils/types.tsx";
import { MrsApi } from "../utils/MrsApi";
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/contexts/authContext";

interface UpdateProfileDialogProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;  
}

const UpdateProfileDialog: React.FC<UpdateProfileDialogProps> = ({open = false, setOpen}) => {  
  const { user, updateUser } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");


  const { toast } = useToast()

  const handleDialogChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      setError(null);
      setLoading(false);
      setCurrentPassword("");
      setNewPassword("");
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!user?._id) throw new Error("User not found");
      const res = await MrsApi.updateAccount(user._id, user.first_name, user.email);
      if ((res as any)?.data?.user) {
        // updateUser((res as any).data.user);
      }
      setOpen(false);

      toast({
        description: "Profile updated successfully"               
      })
      
    } catch (err: any) {
      setError(err?.message ?? err?.json?.message ?? "Failed to update account");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (!user?._id) throw new Error("User not found");
      await MrsApi.updateAccountPassword(user._id, currentPassword, newPassword);
      setOpen(false);
      setCurrentPassword("");
      setNewPassword("");
      toast({
        description: "Password updated successfully"
      })
    } catch (err: any) {
      setError(err?.error ?? err?.json?.error ?? "Failed to update password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>      
      <DialogContent className="shadow-none sm:max-w-[425px] gap-3 p-3 justify-center">
        <DialogHeader>
          <DialogTitle className="text-black text-base font-medium font-['Inter'] leading-none">
            Update Profile
          </DialogTitle>
        </DialogHeader>
        {error && (
          <div className="text-red-500 text-sm mb-2">{error}</div>
        )}
        <Tabs defaultValue="account" className="w-[400px]">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="password">Password</TabsTrigger>
          </TabsList>
          <TabsContent value="account">
            <Card className="shadow-none !border-none">
              <CardHeader>
                <CardDescription>
                  Make changes to your account here. Click save when you're done to keep them.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="space-y-1">
                  <Label htmlFor="name">Name</Label>
                  <Input className="shadow-none" id="name" value={user?.first_name}
                    onChange={(e) => updateUser({ ...user, first_name: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="username">Username</Label>
                  <Input className="shadow-none" type="email" id="email" value={user?.email}
                    onChange={(e) => updateUser({ ...user, email: e.target.value })}
                  />
                </div>
                <div className="pb-3"></div>
              </CardContent>
              <CardFooter className="flex gap-2">
                <Button type="button" variant="default" size="sm" onClick={handleSave} disabled={loading}
                  className="text-white text-sm font-medium leading-normal py-[18px]">
                  {loading ? "Saving..." : "Save changes"}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
          <TabsContent value="password">
            <Card className="shadow-none">
              <CardHeader>
                <CardDescription>
                  Make changes to your account here. Click save when you're done to keep them.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="space-y-1">
                  <Label htmlFor="current">Current password</Label>
                  <Input id="current" type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="new">New password</Label>
                  <Input id="new" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                </div>
                <div className="pb-3"></div>
              </CardContent>
              <CardFooter>
                <Button type="button" variant="default" size="sm"
                  className="text-white text-sm font-medium leading-normal py-[18px]" onClick={handlePasswordReset} disabled={loading}>
                  Save changes
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default UpdateProfileDialog;
