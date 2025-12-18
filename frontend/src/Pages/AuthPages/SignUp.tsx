import React, { useState } from "react";
import { Link } from "react-router-dom";
import { registerUser } from "../../Services/UserService";
import {
  TextInput,
  Checkbox,
  Button,
  PasswordInput,
  LoadingOverlay,
} from "@mantine/core"; // Import Mantine components
import Label from "../../components/form/Label";
import PageMeta from "../../components/common/PageMeta";
import GridShape from "../../components/common/GridShape";
import { IconAt, IconChartAreaLineFilled } from "@tabler/icons-react";
import { signupValidation } from "../../Services/FormValidation";
import { IconCheck, IconX } from "@tabler/icons-react";
import { useNavigate } from "react-router-dom";
import { notifications } from "@mantine/notifications";
import { ChevronLeftIcon } from "../../icons";
import {
  errorNotification,
  SuccesNotification,
} from "../../Services/Notificationserve";

const form = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  accountType: "USER",
};

export default function SignUp() {
  const isDark = document.documentElement.classList.contains("dark");
  const [formerror, setFormerror] = useState<{ [key: string]: string }>(form);
  const [formData, setFormData] = useState<{ [key: string]: string }>(form);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const navigate = useNavigate();
  const [loading, setloading] = useState(false);

  const handleChange = (e: any) => {
    let name = e.target.name;
    let value = e.target.value;
    setFormData({
      ...formData,
      [name]: value,
    });
    setFormerror({ ...formerror, [name]: signupValidation(name, value) });
    if (name === "password" && formData.confirmPassword !== "") {
      let err = "";
      if (formData.confirmPassword !== value) {
        err = "Passwords do not match!";
      }
      setFormerror({
        ...formerror,
        [name]: signupValidation(name, value),
        confirmPassword: err,
      });
    }
    if (name === "confirmPassword") {
      if (formData.password !== value) {
        setFormerror({ ...formerror, [name]: "Passwords do not match!" });
      } else {
        setFormerror({ ...formerror, [name]: "" });
      }
    }
  };

  const handleSubmit = (e: any) => {
    let valid = true,
      newFormerror: { [key: string]: string } = {};
    for (let key in FormData) {
      if (key === "accountType") continue;
      if (key !== "confirmPassword")
        newFormerror[key] = signupValidation(key, formData[key]);
      else if (formData[key] !== formData["password"])
        newFormerror[key] = "Password do not Match";
      if (newFormerror[key]) {
        valid = false;
      }
    }
    setFormerror(newFormerror);
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      notifications.show({
        color: "teal",
        title: "Error!..",
        message: "Please Enter Password Correct ....",
        withCloseButton: true,
        className: "!border-red",
        withBorder: true,
        icon: (
          <IconX
            style={{
              width: "95%",
              height: "95%",
              color: "white",
              backgroundColor: "red",
              borderRadius: "50%",
            }}
          />
        ),
        styles: {
          root: {
            backgroundColor: isDark ? "#2e4053 " : "#fadbd8",
            borderColor: "red",
          },
          title: { color: isDark ? "white" : "black" },
          description: { color: isDark ? "white" : "black" },
        },
      });

      return;
    }
    if (!acceptTerms) {
      notifications.show({
        color: "teal",
        title: "Error!..",
        message: "Please accept all terms and Condition....",
        withCloseButton: true,
        className: "!border-red",
        withBorder: true,
        icon: (
          <IconX
            style={{
              width: "95%",
              height: "95%",
              color: "white",
              backgroundColor: "red",
              borderRadius: "50%",
            }}
          />
        ),
        styles: {
          root: {
            backgroundColor: isDark ? "#2e4053 " : "#fadbd8",
            borderColor: "red",
          },
          title: { color: isDark ? "white" : "black" },
          description: { color: isDark ? "white" : "black" },
        },
      });

      return;
    }
    console.log("Form Data Submitted:", formData);
    if (valid === true) {
      setloading(true);
      registerUser(formData)
        .then((res) => {
          console.log(res);
          SuccesNotification(
            "Registerd Succesfully",
            "Redirecting to Login Page ...."
          );
          setTimeout(() => {
            navigate("/signin");
          }, 4000);
        })
        .catch((err) => {
          console.log(err);
          setloading(false);
          errorNotification("Registerd Failed", err.response.data.errorMessage);
        });
    }
  };

  const icon = <IconAt size="0.8rem" />;

  return (
    <>
      <LoadingOverlay
        visible={loading}
        zIndex={1000}
        overlayProps={{ radius: "sm", blur: 2 }}
        loaderProps={{ color: "blue", type: "bars" }}
      />
      <PageMeta
        title="React.js SignUp Dashboard | TailAdmin - Next.js Admin Dashboard Template"
        description="This is React.js SignUp Tables Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <div className="relative !font-['poppins'] flex w-full h-screen px-4 py-6 overflow-hidden bg-white z-1 dark:bg-gray-900 sm:p-0 ">
        <div className="flex flex-col flex-1 p-6 rounded-2xl sm:rounded-none sm:border-0 sm:p-8">
          <div className="w-full max-w-md text-left mb-2 !mt-0">
            <Link
              to="/"
              className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 "
            >
              <ChevronLeftIcon />
              Back to dashboard
            </Link>
          </div>
          <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
            <div>
              <div className="mb-5 sm:mb-8">
                <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
                  Sign Up
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Create your account to get started!
                </p>
              </div>
              <div>
                <form onSubmit={handleSubmit} autoComplete="off">
                  <div className="space-y-6">
                    {/* Name Field */}
                    <div>
                      <Label>
                        Name <span className="text-error-500">*</span>{" "}
                      </Label>
                      <TextInput
                        name="name"
                        radius="md"
                        size="md"
                        error={formerror.name}
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter your name"
                        required
                        classNames={{
                          input:
                            "dark:bg-gray-800 dark:text-white dark:border-gray-700", // Dark mode styles
                        }}
                      />
                    </div>

                    {/* Email Field */}
                    <div>
                      <Label>
                        Email <span className="text-error-500">*</span>{" "}
                      </Label>
                      <TextInput
                        name="email"
                        radius="md"
                        size="md"
                        error={formerror.email}
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="info@gmail.com"
                        required
                        classNames={{
                          input:
                            "dark:bg-gray-800 dark:text-white dark:border-gray-700", // Dark mode styles
                        }}
                        leftSection={icon}
                      />
                    </div>

                    {/* Password Field */}
                    <div>
                      <Label>
                        Password <span className="text-error-500">*</span>{" "}
                      </Label>
                      <div className="relative">
                        <PasswordInput
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          error={formerror.password}
                          radius="md"
                          size="md"
                          placeholder="Enter your password"
                          required
                          classNames={{
                            input:
                              "dark:bg-gray-800 dark:text-white dark:border-gray-700", // Dark mode styles
                          }}
                        />
                      </div>
                    </div>

                    {/* Confirm Password Field */}
                    <div>
                      <Label>
                        Confirm Password{" "}
                        <span className="text-error-500">*</span>{" "}
                      </Label>
                      <div className="relative">
                        <PasswordInput
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          error={formerror.confirmPassword}
                          radius="md"
                          size="md"
                          placeholder="Confirm your password"
                          required
                          classNames={{
                            input:
                              "dark:bg-gray-800 dark:text-white dark:border-gray-700", // Dark mode styles
                          }}
                        />
                      </div>
                    </div>

                    {/* Terms and Conditions Checkbox */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Checkbox
                          checked={acceptTerms}
                          onChange={(e) =>
                            setAcceptTerms(e.currentTarget.checked)
                          }
                          classNames={{
                            label: "dark:text-white", // Dark mode styles
                          }}
                        />
                        <span className="block font-normal text-gray-700 text-theme-sm dark:text-gray-400">
                          I accept the Terms and Conditions
                        </span>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <div>
                      <Button
                        loading={loading}
                        type="submit" // Ensure the button submits the form
                        size="md"
                        variant="gradient"
                        gradient={{ from: "violet", to: "red", deg: 268 }}
                      >
                        &nbsp; &nbsp; Sign Up &nbsp; &nbsp;
                      </Button>
                    </div>
                  </div>
                </form>

                {/* Login Link */}
                <div className="mt-5">
                  <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
                    Already have an account? {""}
                    <Link
                      to="/signin"
                      className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
                    >
                      Sign In
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="relative items-center justify-center flex-1 hidden p-8 z-1 bg-brand-950 dark:bg-white/5 lg:flex">
          <GridShape />
          <div className="flex flex-col items-center max-w-xs">
            <Link to="/" className="block mb-4">
              <div className="flex items-center dark:text-white text-white">
                <IconChartAreaLineFilled
                  width={100}
                  height={60}
                  className="text-azure-950"
                />
                <h1 className="text-5xl font-semibold text-azure-950">Innvo</h1>
              </div>
            </Link>
            <p className="text-center text-gray-400 dark:text-white/60">
              Smart Inventory Tracker for your business <br />
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
