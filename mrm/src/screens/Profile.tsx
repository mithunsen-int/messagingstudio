import 'bootstrap/dist/css/bootstrap.min.css';
import React, { useState, useEffect } from "react";
import { MrsApi } from '@/utils/MrsApi';
import { Helmet } from "react-helmet";
import { redirect, Link, useLoaderData } from 'react-router-dom';
import { Container, Row, Col, Form} from "react-bootstrap";
import {Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle} from "@/components/ui/card";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Footer from "@/components/Footer";
export type User = {
    _id: string;
    email: string;
    first_name: string;
    last_name: string | undefined;
    clientId: string;
};

export default function Profile() {
    const profile = useLoaderData() as any;
    const [first_name, setFirstName] = useState('');
    const [client_id, setClientId] = useState('');
    const [password, setPassword] = useState('');
    const [password1, setPassword1] = useState('');
    const [username, setUsername] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!username || !first_name) {
            setError('Please fill in all fields');
            return;
        }
        try {
            if (username.indexOf("@") === -1) {
                setError('Please enter a valid email address');
                return;
            }
            if (username.split("@")[1].indexOf(".") === -1) {
                setError('Please enter a valid email address');
                return;
            }
            const userId = await MrsApi.getUserId();
            const user = await MrsApi.client.get(`/user`);
            console.log(userId);
            await MrsApi.updateProfile(userId,username, user.data.password,first_name,user.data.client_id);
            //window.location.reload();
        } catch (err: any) {
            //console.log(err)
            if (err.json.error) {
                setError(err.json.error);
            } else {
                setError(JSON.stringify(err.json));
            }
        }
    };

    return (
        <>
            <Helmet>
                <title>
                    Profile - MessagingStudio – RCS Bot Builder
                </title>
            </Helmet>
            <div className="container">
                <div className="justify-content-center bottom10 top10 row">
                    <div className="col-lg-4 col-md-8 col-12">
                        <Form onSubmit={handleSubmit}>
                            <Tabs defaultValue="account" className="w-[400px]">
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="account">Account</TabsTrigger>
                                    <TabsTrigger value="password">Password</TabsTrigger>
                                </TabsList>
                                <TabsContent value="account">
                                    <Card>
                                        <CardHeader>
                                            <CardDescription>Make changes to your account here. Click save when you're done
                                                to
                                                keep them.</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <Form.Group className="mb-3" controlId="formBasicEmail">
                                                <Form.Label>Name</Form.Label>
                                                <Input type="text"
                                                       value={first_name}
                                                       onChange={(e) => setFirstName(e.target.value)}
                                                       placeholder='Your name'
                                                       autoFocus
                                                />
                                            </Form.Group>
                                            <Form.Group className="mb-3" controlId="formBasicEmail">
                                                <Form.Label>Email</Form.Label>
                                                <Input type="text"
                                                       value={username}
                                                       onChange={(e) => setUsername(e.target.value)}
                                                       placeholder='youremail@domain.com'
                                                       autoFocus
                                                />
                                            </Form.Group>
                                            {error && <p>{error}</p>}
                                            <br/>
                                        </CardContent>
                                        <CardFooter>
                                            <Button className="col-5  p-3 mt-2 mb-2" variant={"default"}>
                                                Save changes
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                </TabsContent>
                                <TabsContent value="password">
                                    <Card>
                                        <CardHeader>
                                            <CardDescription>Make changes to your account here. Click save when you're done to keep them.</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <Form.Group className="mb-3" controlId="formBasicEmail">
                                                <Form.Label>Old Password</Form.Label>
                                                <Input
                                                    type="password"
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    placeholder='******'
                                                />
                                            </Form.Group>
                                            <Form.Group className="mb-3" controlId="formBasicEmail">
                                                <Form.Label>New Password</Form.Label>
                                                {/*add field  for the updated password and the functionality */}
                                                <Input
                                                    type="password"
                                                    value={password1}
                                                    onChange={(e) => setPassword1(e.target.value)}
                                                    placeholder='******'
                                                />
                                            </Form.Group>
                                            {error && <p>{error}</p>}
                                            <br/>
                                        </CardContent>
                                        <CardFooter>
                                            <Button className="col-5  p-3 mt-2 mb-2" variant={"default"}>
                                                Save changes
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                </TabsContent>
                            </Tabs>
                        </Form>
                    </div>
                </div>
                <Footer/>
            </div>
        </>
    );
}

export async function loader({params}: { params: any }) {
    const loggedIn = MrsApi.isAuth();
    if (!loggedIn) {
        console.log("User is not logged in");
        return redirect("/");
    }
    const profile = await MrsApi.getUser();
    return profile;
}
