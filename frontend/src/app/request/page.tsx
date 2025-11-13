"use client";

import { CheckCircleIcon, CopyIcon } from "@chakra-ui/icons";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  AlertTitle,
  Box,
  Button,
  Container,
  Flex,
  Heading,
  HStack,
  IconButton,
  Spinner,
  Text,
  useToast,
  VStack,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { RequestForm } from "@/components/RequestForm";
import {
  BreakGlassRequest,
  CreateRequestPayload,
  createRequest,
  getRequestById,
} from "@/lib/api";
import { buildCliCommand, getProviderConsoleUrl } from "@/lib/cli";

export default function RequestPage() {
  const toast = useToast();
  const [latestRequest, setLatestRequest] = useState<BreakGlassRequest | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPolling, setIsPolling] = useState(false);

  const handleSubmit = async (payload: CreateRequestPayload) => {
    setIsSubmitting(true);
    try {
      const request = await createRequest(payload);
      setLatestRequest(request);
      toast({ title: "Request submitted", status: "success" });
    } catch (error) {
      toast({ title: "Unable to submit request", status: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!latestRequest?.id || latestRequest.status !== "pending") {
      setIsPolling(false);
      return;
    }
    setIsPolling(true);
    const requestId = latestRequest.id;
    const interval = setInterval(async () => {
      try {
        const updated = await getRequestById(requestId);
        setLatestRequest(updated);
      } catch (error) {
        // swallow errors while polling
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [latestRequest?.id, latestRequest?.status]);

  const handleCopy = async () => {
    if (!latestRequest) return;
    const command = buildCliCommand(latestRequest);
    try {
      await navigator.clipboard.writeText(command);
      toast({ title: "CLI command copied", status: "success" });
    } catch (error) {
      toast({ title: "Clipboard unavailable", description: command, status: "info" });
    }
  };

  const renderStatusPanel = () => {
    if (!latestRequest) {
      return (
        <Alert status="info" rounded="lg">
          <AlertIcon />
          <Box>
            <AlertTitle>No request yet</AlertTitle>
            <AlertDescription>Submit the form to start a break-glass workflow. We&apos;ll track the approval here.</AlertDescription>
          </Box>
        </Alert>
      );
    }

    if (latestRequest.status === "pending") {
      return (
        <VStack spacing={4} align="stretch">
          <HStack>
            <Spinner />
            <Heading size="sm">Waiting for {latestRequest.requested_role} approval</Heading>
          </HStack>
          <Text color="gray.600">
            We&apos;ll refresh every few seconds. You can close this tab and reopen it later, just keep your request ID handy:{" "}
            <strong>{latestRequest.id}</strong>
          </Text>
          <Box bg="gray.50" p={4} rounded="md" borderWidth="1px" borderColor="gray.200">
            <Text fontSize="sm" color="gray.500">
              Scope
            </Text>
            <Text fontWeight="medium">
              {latestRequest.project} - {latestRequest.cloud_provider.toUpperCase()} - {latestRequest.account_id}
            </Text>
          </Box>
        </VStack>
      );
    }

    const isApproved = latestRequest.status === "approved";

    return (
      <VStack align="stretch" spacing={4}>
        <Alert status={isApproved ? "success" : "error"} rounded="lg">
          <AlertIcon />
          <Box>
            <AlertTitle>
              {isApproved ? "Approved" : "Rejected"} - request #{latestRequest.id.slice(0, 8)}
            </AlertTitle>
            <AlertDescription>
              {isApproved ? "Use the CLI command below to assume your break-glass role." : latestRequest.decision_comment ?? "Please contact the admin team for next steps."}
            </AlertDescription>
          </Box>
        </Alert>
        {isApproved && (
          <Box bg="gray.900" color="green.100" rounded="md" p={4} position="relative" fontFamily="monospace">
            <Text fontSize="sm" mb={2}>
              CLI command
            </Text>
            <Text fontSize="sm" whiteSpace="pre-wrap">
              {buildCliCommand(latestRequest)}
            </Text>
            <IconButton
              aria-label="Copy CLI command"
              icon={<CopyIcon />}
              size="sm"
              position="absolute"
              top="3"
              right="3"
              onClick={handleCopy}
            />
          </Box>
        )}
        {isApproved && (
          <Button
            colorScheme="teal"
            rightIcon={<CheckCircleIcon />}
            as="a"
            href={getProviderConsoleUrl(latestRequest)}
            target="_blank"
            rel="noreferrer"
          >
            Continue to cloud console
          </Button>
        )}
      </VStack>
    );
  };

  return (
    <Container maxW="6xl" py={12}>
      <Flex direction={{ base: "column", lg: "row" }} gap={12}>
        <Box flex="1">
          <Heading size="lg" mb={2}>
            Request elevated access
          </Heading>
          <Text color="gray.600" mb={6}>
            Fill out the incident details and scope. We&apos;ll ping security automatically and keep you updated on this page.
          </Text>
          <RequestForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
        </Box>
        <Box flex="1" bg="white" p={6} rounded="lg" shadow="lg" borderWidth="1px" borderColor="gray.200" minH="300px">
          <Heading size="md" mb={4}>
            Status tracker
          </Heading>
          {isPolling && (
            <Text fontSize="sm" color="gray.500" mb={4}>
              Auto-refreshing for approvals...
            </Text>
          )}
          {renderStatusPanel()}
        </Box>
      </Flex>
    </Container>
  );
}
