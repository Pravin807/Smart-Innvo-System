import { Button, Modal, PinInput, TextInput } from "@mantine/core";
import { useState } from "react";
import { IconAt } from "@tabler/icons-react";
import { changePass, sendOtp, verifyOtp } from "../../Services/UserService";
import { PasswordInput } from "@mantine/core";
import { signupValidation } from "../../Services/FormValidation";
import {
  errorNotification,
  SuccesNotification,
} from "../../Services/Notificationserve";
import { useInterval } from "@mantine/hooks";

const ResetPass = (props: any) => {
  const isDark = document.documentElement.classList.contains("dark");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passErr, setPasserr] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [verified, setverified] = useState(false);
  const [resentLoader, setResentLoader] = useState(false);
  const [seconds, setSeconds] = useState(60);
  const interval = useInterval(() => {
    if (seconds === 0) {
      setResentLoader(false);
      setSeconds(60);
      interval.stop();
    } else setSeconds((s) => s - 1);
    setSeconds((s) => s - 1);
  }, 1000);

  const icon = <IconAt size="0.8rem" />;
  const handleSendOtp = () => {
    setOtpSending(true);
    sendOtp(email)
      .then(() => {
        console.log("OTP sent successfully");
        SuccesNotification(
          "OTP Sent Succesfully",
          "Enter the OTP to Reset Your Password"
        );
        setOtpSent(true);
        setOtpSending(false);
        setResentLoader(true);
        interval.start();
      })
      .catch((err) => {
        errorNotification(
          "OTP Sending Failed !..",
          err.response.data.errorMessage
        );
        console.log(err);
      });
  };
  const hanadleverifyotp = (otp: string) => {
    verifyOtp(email, otp)
      .then((res) => {
        SuccesNotification(
          "OTP Verified Succesful!..",
          "Enter New Password To reset"
        );
        setverified(true);
        console.log(res);
      })
      .catch((err) => {
        errorNotification(
          "OTP Verification Failed !..",
          err.response.data.errorMessage
        );
        console.log(err);
      });
  };

  const resendOtp = () => {
    if (resentLoader) return;
    handleSendOtp();
  };

  const changeEmail = () => {
    setOtpSent(false);
    setResentLoader(false);
    setSeconds(60);
    setverified(false);
    interval.stop();
  };
  const handleResetPassword = () => {
    changePass(email, password)
      .then((res) => {
        console.log(res);
        SuccesNotification(
          "Password Reset Successfully",
          "Login With New Password"
        );
        props.close();
      })
      .catch((err) => {
        console.log(err);
        errorNotification(
          "Password Reset Failed !..",
          err.response.data.errorMessage
        );
      });
  };

  return (
    <Modal
      opened={props.opened}
      onClose={props.close}
      title="Reset Password"
      styles={{
        content: {
          backgroundColor: isDark ? "#374151" : "#fff", // Dark background for modal content
        },
        header: {
          backgroundColor: isDark ? "#374151" : "#fff", // Dark background for header
          color: isDark ? "#fff" : "#374151", // Light text for dark mode
        },
        title: {
          color: isDark ? "#fff" : "#374151", // Light text for dark mode
        },
        body: {
          backgroundColor: isDark ? "#374151" : "#fff", // Dark background for body
          color: isDark ? "#fff" : "#374151", // Light text for dark mode
        },
      }}
    >
      <div className="flex flex-col gap-6 ">
        <TextInput
          name="email"
          radius="md"
          size="md"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your Email"
          rightSection={
            <Button
              loading={otpSending && !otpSent}
              onClick={handleSendOtp}
              size="xs"
              className={`mr-1 ${
                isDark
                  ? email === "" || otpSent
                    ? "dark:bg-gray-500 dark:text-gray-300 dark:hover:bg-gray-500" // Disabled state in dark mode
                    : "dark:bg-blue-600 dark:text-white dark:hover:bg-blue-700" // Enabled state in dark mode
                  : email === "" || otpSent
                  ? "bg-gray-300 text-gray-600 hover:bg-gray-300" // Disabled state in light mode
                  : "bg-blue-600 text-white hover:bg-blue-700" // Enabled state in light mode
              }`}
              autoContrast
              variant="filled"
              disabled={email === "" || otpSent}
            >
              Login
            </Button>
          }
          rightSectionWidth="xl"
          required
          classNames={{
            input: "dark:bg-gray-800 dark:text-white dark:border-gray-700", // Dark mode styles
          }}
          leftSection={icon}
        />
        {otpSent && (
          <div className="flex justify-center">
            <PinInput
              length={6}
              onComplete={hanadleverifyotp}
              type="number"
              inputType="tel"
              inputMode="numeric"
              className="mx-auto"
              size="md"
              gap="lg"
            />
          </div>
        )}

        {otpSent && !verified && (
          <div className="flex gap-5">
            <Button
              fullWidth
              loading={otpSending}
              onClick={resendOtp}
              autoContrast
              variant="light"
            >
              {resentLoader ? seconds : "Resend"}
            </Button>
            <Button
              fullWidth
              loading={otpSending}
              onClick={changeEmail}
              autoContrast
              variant="filled"
            >
              Change Email
            </Button>
          </div>
        )}
        {verified && (
          <PasswordInput
            name="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setPasserr(signupValidation("password", e.target.value));
            }}
            error={passErr}
            placeholder="Enter Your New Password"
            required
            label="Password"
            withAsterisk
            classNames={{
              input: "dark:bg-gray-800 dark:text-white dark:border-gray-700", // Dark mode styles
            }}
          />
        )}
        {verified && (
          <Button
            fullWidth
            loading={otpSending}
            onClick={handleResetPassword}
            autoContrast
            variant="filled"
          >
            Submit
          </Button>
        )}
      </div>
    </Modal>
  );
};

export default ResetPass;
