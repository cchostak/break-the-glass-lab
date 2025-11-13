"use client";

import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  NumberInput,
  NumberInputField,
  Select,
  Textarea,
  VStack,
} from "@chakra-ui/react";
import { useState } from "react";
import { CreateRequestPayload } from "../lib/api";

type RequestFormProps = {
  onSubmit: (payload: CreateRequestPayload) => Promise<void>;
  isSubmitting?: boolean;
};

const providers = ["aws", "gcp", "azure", "okta"];

const defaultPayload: CreateRequestPayload = {
  requester: "",
  cloud_provider: providers[0],
  account_id: "",
  project: "",
  requested_role: "break-glass-admin",
  duration_minutes: 30,
  reason: "",
};

export function RequestForm({ onSubmit, isSubmitting }: RequestFormProps) {
  const [payload, setPayload] = useState<CreateRequestPayload>({ ...defaultPayload });

  const handleChange = (field: keyof CreateRequestPayload, value: string | number) => {
    setPayload((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit(payload);
    setPayload({ ...defaultPayload });
  };

  return (
    <Box as="form" onSubmit={handleSubmit} bg="white" p={6} rounded="lg" shadow="lg" borderWidth="1px" borderColor="gray.200">
      <VStack spacing={4} align="stretch">
        <FormControl isRequired>
          <FormLabel>Requester Email</FormLabel>
          <Input
            value={payload.requester}
            onChange={(event) => handleChange("requester", event.target.value)}
            placeholder="engineer@company.com"
            type="email"
          />
        </FormControl>
        <FormControl isRequired>
          <FormLabel>Cloud Provider</FormLabel>
          <Select value={payload.cloud_provider} onChange={(event) => handleChange("cloud_provider", event.target.value)}>
            {providers.map((provider) => (
              <option key={provider} value={provider}>
                {provider.toUpperCase()}
              </option>
            ))}
          </Select>
        </FormControl>
        <FormControl isRequired>
          <FormLabel>Account / Subscription ID</FormLabel>
          <Input
            value={payload.account_id}
            onChange={(event) => handleChange("account_id", event.target.value)}
            placeholder="123456789012"
          />
        </FormControl>
        <FormControl isRequired>
          <FormLabel>Project / Workspace</FormLabel>
          <Input value={payload.project} onChange={(event) => handleChange("project", event.target.value)} placeholder="prod-payments" />
        </FormControl>
        <FormControl isRequired>
          <FormLabel>Role or Permission Set</FormLabel>
          <Input
            value={payload.requested_role}
            onChange={(event) => handleChange("requested_role", event.target.value)}
            placeholder="SecurityAuditor"
          />
        </FormControl>
        <FormControl isRequired>
          <FormLabel>Duration (minutes)</FormLabel>
          <NumberInput min={5} max={240} value={payload.duration_minutes} onChange={(_, valueAsNumber) => handleChange("duration_minutes", Number.isNaN(valueAsNumber) ? 0 : valueAsNumber)}>
            <NumberInputField />
          </NumberInput>
        </FormControl>
        <FormControl isRequired>
          <FormLabel>Business Justification</FormLabel>
          <Textarea
            value={payload.reason}
            onChange={(event) => handleChange("reason", event.target.value)}
            placeholder="Need to unblock pager incident in production"
          />
        </FormControl>
        <Button type="submit" colorScheme="teal" isLoading={isSubmitting}>
          Request Access
        </Button>
      </VStack>
    </Box>
  );
}
