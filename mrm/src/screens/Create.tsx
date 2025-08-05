import './Create.scss';
import 'bootstrap/dist/css/bootstrap.min.css';
import React, { useState, useEffect } from "react";
import { MrsApi } from '@/utils/MrsApi';
import { Helmet } from "react-helmet";
import { Container, Row, Col, Form, Button } from "react-bootstrap";
import { Navigate, Link } from 'react-router-dom';
import { RiAddBoxLine, RiArrowRightSLine } from 'react-icons/ri';

export default function Create() {
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [redirectTo, setRedirectTo] = useState<string | null>(null);
  useEffect(() => {
    document.body.classList.add('fancybackground')
    return () => {
      document.body.classList.remove('fancybackground')
    }
  }, [])

const handleSubmit = async (event : any) => {
  event.preventDefault();
  setIsLoading(true);

  try {
      // Call the API to create a new design
      const design = await MrsApi.createDesign(name);

      // Redirect to the edit page with the design id
      if (!design || !design._id) {
        console.log("Design not created")
        return
      }
      setRedirectTo(`/studio/${design._id}/edit`);
  } catch (error) {
      console.error('Error creating design:', error);
  } finally {
      setIsLoading(false);
  }
};
    return (
        <>
        <Helmet>
            <title>
                Create - MessagingStudio – RCS Bot Builder
            </title>
        </Helmet>
        <Container className="featured-container">
            {redirectTo && <Navigate to={redirectTo} />}
            <Row className="justify-content-left align-items-left breadcrumb-row">
                <Col xs={12} md={12} lg={12} className="breadcrumb-col">
                    <p><Link to="/">Your Designs</Link></p>
                    <span className='breadcrumb-separator'><RiArrowRightSLine /></span>
                    <p>New design</p>
                </Col>
            </Row>
            <hr />
            <Row>
                <Col xs={12} md={12} lg={10} >
                    <Form onSubmit={handleSubmit}>
                        <Form.Group controlId="designName">
                            <Form.Label>Design Name</Form.Label>
                            <Form.Control
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder="Enter design name"
                                autoFocus={true}
                            />
                        </Form.Group>
                        <br/>
                        <Button variant="primary" type="submit" className="maincta" disabled={isLoading}>
                            {/* <RiAddBoxLine className="menuicon" /> */}
                            Create
                        </Button>
                    </Form>
                </Col>
            </Row>
        </Container>
        </>
    );
}

export async function loader({ params }: { params: any}) {
    return true;
  }
