import React, { useState } from "react";
import { MrsApi } from "@/utils/MrsApi";
import { Helmet } from "react-helmet";
import { redirect, Navigate, Link, useSearchParams } from "react-router-dom";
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
import Footer from "@/components/Footer";
import { UserPlusIcon } from "lucide-react";

export default function Signup() {
  const [firstName, setFirstName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [client_id, setClientId] = useState("");
  const [error, setError] = useState("");
  const [justloggedin, setJustLoggedIn] = useState(false);
  const { updateAuth } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password || !firstName || !client_id) {
      setError("Please fill in all fields");
      return;
    }
    try {
      if (username.indexOf("@") === -1) {
        setError("Please enter a valid email address");
        return;
      }
      if (client_id.length < 1) {
        setError("Please enter a valid clientId");
        return;
      } else {
        if (username.split("@")[1].indexOf(".") === -1) {
          setError("Please enter a valid email address");
          return;
        }
      }
      await MrsApi.signup(username, password, firstName, client_id);
      console.log(
        "Signup successful, now logging in",
        username,
        password,
        firstName,
        client_id
      );
      await MrsApi.login(username, password);
      console.log("Login successful, now updating profile");
      //await MrsApi.putProfile(first_name)
      updateAuth();
      const invite = searchParams.get("invite");
      if (invite) {
        console.log("Update successful, saving the invite");
        //await MrsApi.putSignedUpWithCode(invite);
      }
      window.location.reload();
    } catch (err: any) {
      //console.log(err)
      if (err.json.error) {
        setError(err.json.error);
      } else {
        setError(err.json);
      }
      setJustLoggedIn(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Signup - MessagingStudio – RCS Bot Builder</title>
      </Helmet>
      <div className="w-100 max-w-[400px] content-center m-auto block">
        <Card>
          <CardHeader>
            <CardTitle className="text-slate-900 text-lg font-semibold font-['Inter'] leading-7">
              SignUp 
            </CardTitle>
            <CardDescription className="w-full text-slate-500 text-sm font-light font-['Inter'] leading-tight">
             If you already have an MessagingStudio account,
              use your login credentials for access.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Label className=" text-sm font-medium  leading-tight pb-2">
              Your Name *
            </Label>
            <Input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Your name"
              autoFocus
            />
            <Label className="text-slate-900 text-sm font-medium  leading-tight pt-3 pb-2">
              Email *
            </Label>
            <Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="you@email.com"
              autoFocus
            />

            <Label className=" text-sm font-medium  leading-tight pt-3 pb-2">
              Password *
            </Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="******"
            />
            <Label className=" text-sm font-medium  leading-tight pt-3 pb-2">
              Invite Code *
            </Label>
            <Input
              type="text"
              value={client_id}
              onChange={(e) => setClientId(e.target.value)}
              placeholder="******"
            />
            {error && (
              <Label className="text-danger-emphasis text-sm font-medium leading-tight pt-2 pb-2 block">
                {error}
              </Label>
            )}
          </CardContent>
          <CardFooter className="pt-3 pb-3">
            <Button
              font-medium
              disabled={!username || !password || !firstName || !client_id}
              className=" p-2.5 mb-2"
              variant={"default"}
              onClick={handleSubmit}
            >
              <UserPlusIcon className="" />
              Signup with Email
            </Button>
            <div className="text-slate-500 text-sm font-normal  leading-tight">
              By creating an account, you accept our &nbsp;
              <Link
                to="/terms"
                className="text-slate-500 text-sm font-normal text-decoration-underline leading-tight"
              >
                Terms of use and Privacy Policy.
              </Link>
            </div>
            <div className="pt-2 text-slate-500 text-sm font-normal  leading-tight">
              Got an account?&nbsp;
              <Link
                to="/login"
                className="text-slate-500 text-sm font-normal text-decoration-underline leading-tight"
              >
                Login here.
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </>
  );
}

export async function loader({ params }: { params: any }) {
  try {
    //check if the user is already logged in
    const loggedIn = MrsApi.isAuth();
    if (loggedIn) {
      console.log("User is already logged in");
      return redirect("/");
    } else {
      console.log("user is not logged in");
      return false;
    }
  } catch (e) {
    throw e;
  }
}
