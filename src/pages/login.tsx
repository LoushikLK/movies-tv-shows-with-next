import { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useAppContext } from "context";
import { Button, Input, useToast } from "components/ui";

const Login = () => {
  const [loading, setLoading] = useState(false);
  const { refetchUser } = useAppContext();
  const { toast } = useToast();
  const router = useRouter();

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: Yup.object({
      email: Yup.string()
        .required("Email is required")
        .email("Please enter a valid email address"),
      password: Yup.string().required("Password is required"),
    }),
    onSubmit: async (values) => {
      try {
        setLoading(true);
        const response = await fetch("/api/user/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });

        const json = await response.json();

        if (response.status === 200) {
          toast({
            variant: "success",
            title: "Welcome back",
            description: json.message,
          });
          formik.resetForm();
          refetchUser();
          router.push("/profile");
          return;
        }

        toast({
          variant: "error",
          title: "Sign in failed",
          description: json.message || "Invalid credentials",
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
        <title>Sign In | MovieHub</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <main className="dark login-ui flex min-h-screen items-center justify-center overflow-x-hidden p-4">
        <div className="w-full max-w-md rounded-3xl liquid-glass p-6 sm:p-8 shadow-2xl">
          <div className="mb-6 text-center">
            <Link
              href="/"
              className="inline-block text-2xl font-extrabold tracking-tight text-white"
            >
              Movie<span className="text-teal-400">Hub</span>
            </Link>
            <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-slate-400">
              Welcome back
            </p>
            <h1 className="mt-1 text-2xl font-bold text-white">
              Sign in to your account
            </h1>
          </div>

          <form onSubmit={formik.handleSubmit} className="flex flex-col gap-4">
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
              placeholder="Enter your password"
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
              Sign In
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-teal-400 hover:text-teal-300"
            >
              Create one
            </Link>
          </p>
        </div>
      </main>
    </>
  );
};

export default Login;
