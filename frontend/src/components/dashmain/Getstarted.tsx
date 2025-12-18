import React from "react";
import { Button, Group, Text } from "@mantine/core";

const Getstarted = () => {
  return (
    <div className="flex flex-col">
      <div className="p-4">
        <Text className="text-gray-700">
          Welcome to your new dashboard. We're here to help you manage your inventory with ease.
        </Text>
        {/* Fixed Group usage */}
        <Group align="flex-end" className="mt-4">
          <Button variant="filled" color="blue">Start Tutorial</Button>
        </Group>
      </div>
      <div className="p-4">
        <Text className="text-gray-700">
          Here’s a quick guide to get you up and running. Check it out to learn the basics of the system.
        </Text>
        {/* Fixed Group usage */}
        <Group align="flex-end" className="mt-4">
          <Button variant="filled" color="green">View Guide</Button>
        </Group>
      </div>
      <div className="p-4">
        <Text className="text-gray-700">
          If you need any assistance, feel free to check our help center or contact support.
        </Text>
        {/* Fixed Group usage */}
        <Group align="flex-end" className="mt-4">
          <Button variant="filled" color="violet">Get Help</Button>
        </Group>
      </div>
    </div>
  );
};
export default Getstarted;
