import { useState } from "react";
import GridShape from "../../components/common/GridShape";
import {
  TextInput,
  Checkbox,
  Button,
  PasswordInput,
  LoadingOverlay,
} from "@mantine/core"; // Import Mantine components
import Label from "../../components/form/Label";
import { Link, useNavigate } from "react-router";
import { ChevronLeftIcon } from "../../icons";
import { loginUser } from "../../Services/UserService";
import { IconAt } from "@tabler/icons-react";
import { IconChartAreaLineFilled } from "@tabler/icons-react";
import { useDisclosure } from "@mantine/hooks";
import ResetPass from "./ResetPass";
import { useDispatch } from "react-redux";
import {
  errorNotification,
  SuccesNotification,
} from "../../Services/Notificationserve";
import { setUser } from "../../Slices/UserSlice";

const form = {
  email: "",
  password: "",
};

export default function SignIn() {
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [formData, setFormData] = useState(form);
  const navigate = useNavigate();
  const [opened, { open, close }] = useDisclosure(false);
  const dispatch = useDispatch();
  const [loading, setloading] = useState(false);
  const handleChange = (e: any) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: any) => {
    e.preventDefault();
    if (!isChecked) {
      errorNotification("Error!...", "Please accept the terms and conditions");
      return;
    }
    e.preventDefault();
    setloading(true);
    console.log("Form Data Submitted:", formData);
    loginUser(formData)
      .then((res) => {
        console.log(res);
        SuccesNotification(
          "Login Succesfully",
          "Redirecting to Main Page ...."
        );
        setTimeout(() => {
          dispatch(setUser(res));
          navigate("/");
        }, 4000);
      })
      .catch((err) => {
        setloading(false);
        console.log(err);
        errorNotification("Login Failed", err.response.data.errorMessage);
      });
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
      <div className="relative  font-['poppins'] flex w-full h-screen px-4 py-6 overflow-hidden bg-white z-1 dark:bg-gray-900 sm:p-0">
        <div className="flex flex-col flex-1 p-6 rounded-2xl sm:rounded-none sm:border-0 sm:p-8">
          <div className="w-full max-w-md pt-10 mx-auto">
            <Link
              to="/"
              className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
            >
              <ChevronLeftIcon />
              Back to dashboard
            </Link>
          </div>
          <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
            <div>
              <div className="mb-5 sm:mb-8">
                <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
                  Sign In
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Enter your email and password to sign in!
                </p>
              </div>
              <div>
                <form onSubmit={handleSubmit}>
                  <div className="space-y-6">
                    <div>
                      <Label>
                        Email <span className="text-error-500">*</span>{" "}
                      </Label>
                      <TextInput
                        name="email"
                        radius="md"
                        size="md"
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
                    <div>
                      <Label>
                        Password <span className="text-error-500">*</span>{" "}
                      </Label>
                      <div className="relative">
                        <PasswordInput
                          name="password"
                          type={showPassword ? "text" : "password"}
                          value={formData.password}
                          onChange={handleChange}
                          radius="md"
                          size="md"
                          placeholder="Enter your password"
                          required
                          classNames={{
                            input:
                              "dark:bg-gray-800 dark:text-white dark:border-gray-700", // Dark mode styles
                          }}
                        />
                        <span
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                        ></span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Checkbox
                          checked={isChecked}
                          onChange={(e) =>
                            setIsChecked(e.currentTarget.checked)
                          }
                          classNames={{
                            label: "dark:text-white", // Dark mode styles
                          }}
                        />
                        <span className="block font-normal text-gray-700 text-theme-sm dark:text-gray-400">
                          Keep me logged in
                        </span>
                      </div>
                      <div
                        onClick={open}
                        className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400 cursor-pointer"
                      >
                        Forgot password?
                      </div>
                    </div>
                    <div>
                      <Button
                        loading={loading}
                        type="submit"
                        size="md"
                        variant="gradient"
                        gradient={{ from: "violet", to: "red", deg: 268 }}
                      >
                        &nbsp; &nbsp; Sign In &nbsp; &nbsp;
                      </Button>
                    </div>
                  </div>
                </form>

                <div className="mt-5">
                  <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
                    Don't have an account? {""}
                    <Link
                      to="/signup"
                      className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
                    >
                      Sign Up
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
      <ResetPass opened={opened} close={close} />
    </>
  );
}
