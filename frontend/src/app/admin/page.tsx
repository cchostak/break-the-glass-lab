"use client";

import {
  Box,
  Container,
  Heading,
  HStack,
  IconButton,
  Tab,
  TabList,
  Tabs,
  Text,
  useToast,
} from "@chakra-ui/react";
import { RepeatIcon } from "@chakra-ui/icons";
import { useCallback, useEffect, useState } from "react";
import { RequestsTable } from "@/components/RequestsTable";
import {
  BreakGlassRequest,
  RequestStatus,
  approveRequest,
  getRequests,
  rejectRequest,
} from "@/lib/api";

const filters: (RequestStatus | "all")[] = ["all", "pending", "approved", "rejected"];

export default function AdminPage() {
  const toast = useToast();
  const [requests, setRequests] = useState<BreakGlassRequest[]>([]);
  const [activeFilter, setActiveFilter] = useState<(typeof filters)[number]>("pending");
  const [isLoading, setIsLoading] = useState(false);

  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    try {
      const status = activeFilter === "all" ? undefined : (activeFilter as RequestStatus);
      const data = await getRequests(status);
      setRequests(data);
    } catch (error) {
      toast({ title: "Failed to load requests", status: "error" });
    } finally {
      setIsLoading(false);
    }
  }, [activeFilter, toast]);

  useEffect(() => {
    void fetchRequests();
  }, [fetchRequests]);

  const handleApprove = async (requestId: string, approver: string, comment?: string) => {
    try {
      await approveRequest(requestId, approver, comment);
      await fetchRequests();
    } catch (error) {
      toast({ title: "Failed to approve request", status: "error" });
    }
  };

  const handleReject = async (requestId: string, approver: string, comment?: string) => {
    try {
      await rejectRequest(requestId, approver, comment);
      await fetchRequests();
    } catch (error) {
      toast({ title: "Failed to reject request", status: "error" });
    }
  };

  return (
    <Container maxW="7xl" py={12}>
      <HStack justify="space-between" mb={6}>
        <Box>
          <Heading size="lg">Admin console</Heading>
          <Text color="gray.600">Review and fulfill break-glass requests. Copy CLI commands once approved.</Text>
        </Box>
        <IconButton aria-label="Refresh requests" icon={<RepeatIcon />} onClick={() => fetchRequests()} isLoading={isLoading} />
      </HStack>

      <HStack justify="space-between" mb={4} align="center">
        <Text fontWeight="medium">Filter by status</Text>
        <Tabs
          variant="soft-rounded"
          colorScheme="teal"
          size="sm"
          onChange={(index) => setActiveFilter(filters[index])}
          index={filters.indexOf(activeFilter)}
        >
          <TabList>
            {filters.map((filter) => (
              <Tab key={filter} textTransform="capitalize">
                {filter}
              </Tab>
            ))}
          </TabList>
        </Tabs>
      </HStack>

      <RequestsTable requests={requests} isLoading={isLoading} onApprove={handleApprove} onReject={handleReject} />
    </Container>
  );
}

