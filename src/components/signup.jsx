import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import * as yup from "yup";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { BeatLoader } from "react-spinners";
import Error from "./error";
import useFetch from "@/hooks/use-fetch";
import { signup } from "@/db/apiAuth";
import { useNavigate } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import {  urlState } from "@/context";

const signUp = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    value: "",
    profile_pic: null,
  });
  const [errors, setErrors] = useState([]);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const longLink = searchParams.get("createNew");

  const handleInputChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: files ? files[0] : value,
    }));
  };

  const { data, error, loading, fn: fnSignUp } = useFetch(signup, formData);
  const { fetchUser } = urlState();
  useEffect(() => {
    if (error === null && data) {
      navigate(`/dashboard?${longLink ? `createNew=${longLink}` : ""}`);
      fetchUser();
    }
  }, [loading, error]);
  const handleLogin = async (e) => {
    e.preventDefault();
    setErrors([]);
    try {
      const schema = yup.object().shape({
        name: yup.string().required("Name is required"),
        email: yup
          .string()
          .email("Invalid email")
          .required("Email is required"),
        password: yup
          .string()
          .min(6, "Password must be at least 6 characters")
          .required("Password is required"),
        profile_pic: yup.mixed().required("Profile picture is required"),
      });

      await schema.validate(formData, { abortEarly: false });
      //api call
      await fnSignUp();
    } catch (e) {
      const newErrors = {};
      e?.inner?.forEach((err) => {
        newErrors[err.path] = err.message;
      });
      setErrors(newErrors);
    }
  };

  return (
    <Card className="w-full max-w-sm space-y-2">
      <CardHeader>
        <CardTitle>Create an account</CardTitle>
        <CardDescription>If you haven't already created one</CardDescription>
        {error && <Error message={error.message} />}
      </CardHeader>
      <CardContent>
        <form onSubmit={handleLogin}>
          <div className="flex flex-col gap-6">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                name="name"
                type="text"
                onChange={handleInputChange}
              />
              {errors.name && <Error message={errors.email} />}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="m@example.com"
                onChange={handleInputChange}
              />
              {errors.email && <Error message={errors.name} />}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                onChange={handleInputChange}
              />
              {errors.password && <Error message={errors.password} />}
            </div>
            <div className="flex gap-2">
              <Label htmlFor="profile_pic">Profile Pic</Label>
              <Input
                id="profile_pic"
                name="profile_pic"
                type="file"
                accept="image/*"
                onChange={handleInputChange}
              />
              {errors.profile_pic && <Error message={errors.profile_pic} />}
            </div>
            <Button type="submit" className="w-full">
              {loading ? (
                <BeatLoader size={10} color="#1F6F5F" />
              ) : (
                "Create Account"
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default signUp;
