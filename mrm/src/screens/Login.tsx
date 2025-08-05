import React, { useState } from "react";
import { MrsApi } from "@/utils/MrsApi";
import { Helmet } from "react-helmet";
import { redirect, Link } from "react-router-dom";
import { useAuth } from "@/contexts/authContext";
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

interface LoginFormProps {
  onLogin: (token: string) => void;
}

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [justLoggedIn, setJustLoggedIn] = useState(false);
  const { updateAuth } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await MrsApi.login(username, password);
      //await MrsApi.putProfile()
      updateAuth();
      window.location.reload();
    } catch (err) {
      setError("Invalid username or password");
      setJustLoggedIn(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Login - MessagingStudio – RCS Bot Builder</title>
      </Helmet>
      <div className="w-full md:w-auto max-w-[400px] content-center m-auto block sm:mb-5">
        <Card>
          <CardHeader>
            <CardTitle className="text-slate-900 text-lg font-semibold font-['Inter'] leading-7">
              LogIn
            </CardTitle>
            <CardDescription className=" text-slate-500 text-sm font-light font-['Inter'] leading-tight">
              If you already have an MessagingStudio account,
              use your login credentials for access.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Label className="text-sm font-medium  leading-tight pb-2">
              Email *
            </Label>
            <Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="you@email.com"
              autoFocus
            />

            <Label className="text-sm font-medium  leading-tight pt-2 pb-2">
              Password *
            </Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="******"
            />

            {error && (
              <Label className="text-danger-emphasis text-sm font-medium  leading-tight pt-2 pb-2">
                {error}
              </Label>
            )}
            <br />
          </CardContent>
          <CardFooter>
            <Button
              className="p-2.5 mb-2 font-medium"
              variant={"default"}
              onClick={handleSubmit}
            >
              <span className="inline-block">
                <img src="/log-in.svg" alt="Log in icon" />
              </span> Log me in!
            </Button>
            <div className="text-slate-500 text-sm font-normal  leading-tight">
              Don’t have an account?&nbsp;
              <Link
                to="/signup"
                className="text-slate-500 text-sm font-normal text-decoration-underline leading-tight"
              >
                Sign up here.
              </Link>
            </div>
            <div className="pt-1">                
               <Link to="/forgot-Password" className="text-slate-500 text-sm font-normal text-decoration-underline leading-tight">I forgot my password.</Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </>
  );
}

export async function loader({ params }: { params: any }) {
  //check if the user is already logged in
  const loggedIn = MrsApi.isAuth();
  if (loggedIn) {
    console.log("User is already logged in");
    return redirect("/");
  } else {
    return false;
  }
}
