import React, { useState, useEffect } from "react";
import { MrsApi } from "@/utils/MrsApi";
import { Helmet } from "react-helmet";
import { redirect, Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email") || "";
  const code = searchParams.get("code") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!code || !email) {
      navigate("/login", { replace: true });
    }
  }, [code, email, navigate]);

  const isPasswordValid = (password) => {
    const pattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return pattern.test(password);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    if (!isPasswordValid(password)) {
      setError(
        "Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, and one number."
      );
      setLoading(false);
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }
    try {
      await MrsApi.resetPasswordWithCode(email, code, password);
      setSuccess("Password reset successful. You can now log in.");
      setPassword(""); // Clear input after reset
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setError("Failed to reset password. Please try again or request a new link.");
    }
    setLoading(false);
  };

  return (
    <>
      <Helmet>
        <title>Reset Password - MessagingStudio – RCS Bot Builder</title>
      </Helmet>
      <div className="w-full md:w-auto max-w-[400px] content-center m-auto block sm:mb-5">
        <Card>
          <CardHeader>
            <CardTitle className="text-slate-900 text-lg font-semibold font-['Inter'] leading-7">
              Reset Password
            </CardTitle>
            <CardDescription className=" text-slate-500 text-sm font-light font-['Inter'] leading-tight">
              To reset your password, please enter your new password.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Label className="text-sm font-medium leading-tight pb-2">
              New Password
            </Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="******"
              autoFocus
            />
            <Label className="text-sm font-medium leading-tight pb-2 mt-4">
              Confirm Password
            </Label>
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="******"
            />
            {error && (
              <Label className="text-danger-emphasis text-sm font-medium leading-tight pt-2 pb-2">
                {error}
              </Label>
            )}
            {success && (
              <Label className="text-success-emphasis text-sm font-medium leading-tight pt-2 pb-2">
                {success}
              </Label>
            )}
            <br />
          </CardContent>
          <CardFooter>
            <Button
              className="p-2.5 mb-2 font-medium"
              variant={"default"}
              onClick={handleSubmit}
              disabled={loading}
            >
              <img src="/log-in.svg" alt="Reset Password" />
              Reset Password
            </Button>
            <div className="text-slate-500 text-sm font-normal leading-tight">
              Remembered your password?&nbsp;
              <Link
                to="/login"
                className="text-slate-500 text-sm font-normal text-decoration-underline leading-tight"
              >
                Log in here.
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </>
  );
}

export async function loader() {
  const loggedIn = MrsApi.isAuth();
  if (loggedIn) {
    console.log("User is already logged in");
    return redirect("/");
  } else {
    return false;
  }
}
