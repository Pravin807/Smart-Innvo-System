import { useState, useEffect } from "react";
import { Modal, Button, TextInput, Text, Grid, Avatar } from "@mantine/core";
import { useForm } from "@mantine/form"; // Import useForm from Mantine
import { useModal } from "../../hooks/useModal";
import { useDispatch, useSelector } from "react-redux";
import {
  getBusinessProfile,
  updateBusinessProfile,
} from "../../Services/BusinessProfile";
import { setProfile } from "../../Slices/BusinessProfileSlice";
import {
  errorNotification,
  SuccesNotification,
} from "../../Services/Notificationserve";

export default function UserMetaCard() {
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.user);
  const profile = useSelector((state: any) => state.BusinessProfile);
  const { isOpen, openModal, closeModal } = useModal();

  // Initialize Mantine form
  const form = useForm({
    initialValues: {
      id: "",
      businessName: "",
      businessEmail: "",
      businessPhone: "",
      businessAddress: "",
      currency: "",
      taxId: "",
    },
    validate: {
      businessName: (value: string) =>
        value.trim() ? null : "Business Name is required",
      businessEmail: (value: string) =>
        /^\S+@\S+$/.test(value) ? null : "Invalid email",
      businessPhone: (value: string) =>
        value.trim().length >= 10
          ? null
          : "Phone number must be at least 10 digits",
      businessAddress: (value: string) =>
        value.trim() ? null : "Address is required",
      currency: (value: string) =>
        value.trim() ? null : "Currency is required",
      taxId: (value: string) => (value.trim() ? null : "TAX ID is required"),
    },
  });

  // Fetch profile data on component mount
  useEffect(() => {
    getBusinessProfile(user.profileid)
      .then((data: any) => {
        dispatch(setProfile(data));
      })
      .catch((error: any) => {
        console.log(error);
      });
  }, [dispatch, user.profileid]);

  // Update form values when profile data changes
  useEffect(() => {
    if (profile) {
      form.setValues({
        id: profile.id || "",
        businessName: profile.businessName || "",
        businessEmail: profile.businessEmail || "",
        businessPhone: profile.businessPhone || "",
        businessAddress: profile.businessAddress || "",
        currency: profile.currency || "",
        taxId: profile.taxId || "",
      });
    }
  }, [profile]);

  const handleSave = () => {
    // Validate form fields
    form.validate();
    if (Object.keys(form.errors).length > 0) {
      return; // Stop if there are validation errors
    }
    if (Object.keys(form.errors).length > 0) {
      return; // Stop if there are validation errors
    }

    // Check if any values have changed
    const hasChanges = Object.keys(form.values).some(
      (key) => form.values[key as keyof typeof form.values] !== profile[key]
    );

    if (!hasChanges) {
      // No changes detected
      errorNotification("No Changes", "No changes were made to the profile.");
      closeModal();
      return;
    }

    // Update the business profile
    updateBusinessProfile(form.values)
      .then((response: any) => {
        SuccesNotification("Changes Successful", "Values Updated Successfully");
        dispatch(setProfile(form.values)); // Update Redux state
        closeModal();
      })
      .catch((error: any) => {
        console.log(error);
      });
  };

  if (!profile) {
    return <Text size="lg">Loading...</Text>;
  }

  return (
    <>
      <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-col items-center w-full gap-6 xl:flex-row">
            <Avatar src="/images/user/owner.jpg" size="lg" radius="xl" />
            <div className="order-3 xl:order-2">
              <Text
                size="lg"
                fw={600}
                className="mb-2 text-center xl:text-left"
              >
                {profile.businessName}
              </Text>
              <Text
                size="sm"
                color="dimmed"
                className="text-center xl:text-left"
              >
                {user.accountType}
              </Text>
              <Text
                size="sm"
                color="dimmed"
                className="text-center xl:text-left"
              >
                {profile.businessAddress}
              </Text>
            </div>
          </div>
          <Button onClick={openModal} variant="outline">
            Edit
          </Button>
        </div>
      </div>

      <Modal
        opened={isOpen}
        onClose={closeModal}
        title="Edit Business Information"
        size="lg"
        zIndex={99999999}
      >
        <form onSubmit={form.onSubmit(handleSave)}>
          <Grid>
            <Grid.Col span={6}>
              <TextInput
                label="Business Name"
                {...form.getInputProps("businessName")}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput
                label="Business Email"
                {...form.getInputProps("businessEmail")}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput
                label="Business Phone"
                {...form.getInputProps("businessPhone")}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput
                label="Business Address"
                {...form.getInputProps("businessAddress")}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput label="Currency" {...form.getInputProps("currency")} />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput label="TAX ID" {...form.getInputProps("taxId")} />
            </Grid.Col>
          </Grid>
          <div className="flex justify-end mt-6 gap-3">
            <Button variant="outline" onClick={closeModal}>
              Close
            </Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
