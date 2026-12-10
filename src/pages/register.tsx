import React, { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useAppContext } from "context";
import { Button, Input, useToast } from "components/ui";

const Register = () => {
  const [loading, setLoading] = useState(false);
  const { refetchUser } = useAppContext();
  const { toast } = useToast();
  const router = useRouter();

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
    },
    validationSchema: Yup.object({
      name: Yup.string()
        .required("Name is required")
        .min(2, "Name must be at least 2 characters"),
      email: Yup.string()
        .required("Email is required")
        .email("Please enter a valid email"),
      password: Yup.string()
        .required("Password is required")
        .min(6, "Password must be at least 6 characters"),
    }),
    onSubmit: async (values) => {
      try {
        setLoading(true);
        const response = await fetch("/api/user/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });

        const json = await response.json();

        if (response.status === 200) {
          toast({
            variant: "success",
            title: "Account created",
            description: json.message || "Registration successful",
          });
          formik.resetForm();
          refetchUser();
          router.push("/profile");
          return;
        }

        toast({
          variant: "error",
          title: "Registration failed",
          description: json.message || "Unable to create account",
        });
      } catch {
        toast({
          variant: "error",
          title: "Error",
          description: "Something went wrong. Please try again.",
        });
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <>
      <Head>
        <title>Create Account | MovieHub</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <main className="dark login-ui flex min-h-screen items-center justify-center overflow-x-hidden p-4 py-10">
        <div className="w-full max-w-md rounded-3xl liquid-glass p-6 sm:p-8 shadow-2xl">
          <div className="mb-6 text-center">
            <Link
              href="/"
              className="inline-block text-2xl font-extrabold tracking-tight text-white"
            >
              Movie<span className="text-teal-400">Hub</span>
            </Link>
            <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-slate-400">
              Join MovieHub
            </p>
            <h1 className="mt-1 text-2xl font-bold text-white">
              Create your account
            </h1>
          </div>

          <form onSubmit={formik.handleSubmit} className="flex flex-col gap-4">
            <Input
              label="Full Name"
              name="name"
              placeholder="Jane Doe"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.name && formik.errors.name
                  ? formik.errors.name
                  : undefined
              }
            />

            <Input
              label="Email"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.email && formik.errors.email
                  ? formik.errors.email
                  : undefined
              }
            />

            <Input
              label="Password"
              type="password"
              name="password"
              placeholder="At least 6 characters"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.password && formik.errors.password
                  ? formik.errors.password
                  : undefined
              }
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="mt-2 w-full"
            >
              Create Account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-teal-400 hover:text-teal-300"
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </>
  );
};

export default Register;
