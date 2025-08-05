import React, { useState } from 'react';
import {Form} from "react-bootstrap";
import { MrsApi } from '@/utils/MrsApi';
import { Helmet } from "react-helmet";
import { redirect, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/authContext';
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle,} from "@/components/ui/card"
import { Input } from "@/components/ui/input"

export default function ForgotPassword() {
    const [username, setUsername] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const { updateAuth } = useAuth();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);
        if (!username) {
            setError('Please fill in all fields');
            setLoading(false);
            return;
        }
        try {
            if (username.indexOf("@") === -1) {
                setError('Please enter a valid email address');
                setLoading(false);
                return;
            }
            await MrsApi.forgotPassword(username);
            setSuccess('If your email exists, a reset link has been sent.');
            setUsername(''); // Clear input after sending reset
        } catch (err: any) {
            if (err.json && err.json.error) {
                setError(err.json.error);
            } else {
                setError('Could not send reset link.');
            }
        }
        setLoading(false);
    };

    return (
        <>
            <Helmet>
                <title>
                    Login - MessagingStudio – RCS Bot Builder
                </title>
            </Helmet>
            <div className="w-full md:w-auto max-w-[400px] content-center m-auto block sm:mb-5">
                <Form onSubmit={handleSubmit}>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-slate-900 text-lg font-semibold font-['Inter'] leading-7">Forgot Password</CardTitle>
                            <CardDescription className="text-slate-500 text-sm font-light font-['Inter'] leading-tight">
                                If you forgot your password, we'll send you reset instructions to your email – just type it in!
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Label className="text-sm font-medium leading-tight pb-2">Email</Label>
                            <Input
                                type="email"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder='you@email.com'
                                autoFocus
                            />
                            {error && <Label className="text-danger-emphasis text-sm font-medium leading-tight pt-2 pb-2">{error}</Label>}
                            {success && <Label className="text-success-emphasis text-sm font-medium leading-tight pt-2 pb-2">{success}</Label>}
                            <br />
                        </CardContent>
                        <CardFooter>
                            <Button className="p-2.5 mb-2 font-medium" variant={"default"} disabled={loading}>
                                <img src="/mail.svg"/>
                                Send reset instructions!
                            </Button>
                            <div className="text-slate-500 text-sm font-normal leading-tight">
                                Don't have an account?&nbsp;
                                <Link to="/signup" className="text-slate-500 text-sm font-normal text-decoration-underline leading-tight">Sign up here.</Link>
                            </div>
                            <div className="pt-1">
                                <Link to="/login" className="text-slate-500 text-sm font-normal text-decoration-underline leading-tight">Back to login.</Link>
                            </div>
                        </CardFooter>
                    </Card>
                </Form>
            </div>
        </>
    );
};

export async function loader({ params }: { params: any}) {
    try {
        //check if the user is already logged in
        const loggedIn = MrsApi.isAuth();
        if (loggedIn) {
            console.log("User is already logged in");
            return redirect("/");
        } else {
            return false
        }
    } catch (e) {
        throw e;
    }
}
