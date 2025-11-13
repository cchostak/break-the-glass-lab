"use client";

import {
  Badge,
  Box,
  Button,
  HStack,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Spinner,
  Table,
  Tbody,
  Td,
  Text,
  Textarea,
  Th,
  Thead,
  Tooltip,
  Tr,
  useDisclosure,
  useToast,
  VStack,
} from "@chakra-ui/react";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { BreakGlassRequest, RequestStatus } from "../lib/api";
import { buildCliCommand } from "../lib/cli";

type RequestsTableProps = {
  requests: BreakGlassRequest[];
  isLoading?: boolean;
  onApprove: (requestId: string, approver: string, comment?: string) => Promise<void>;
  onReject: (requestId: string, approver: string, comment?: string) => Promise<void>;
};

type DecisionKind = Extract<RequestStatus, "approved" | "rejected">;

const statusColor: Record<RequestStatus, string> = {
  pending: "yellow",
  approved: "green",
  rejected: "red",
  expired: "gray",
};

export function RequestsTable({ requests, isLoading, onApprove, onReject }: RequestsTableProps) {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const [selectedRequest, setSelectedRequest] = useState<BreakGlassRequest | null>(null);
  const [decision, setDecision] = useState<DecisionKind>("approved");
  const [approver, setApprover] = useState("");
  const [comment, setComment] = useState("");
  const [isSubmittingDecision, setIsSubmittingDecision] = useState(false);

  const openDecisionModal = (request: BreakGlassRequest, type: DecisionKind) => {
    setSelectedRequest(request);
    setDecision(type);
    onOpen();
  };

  const handleDecision = async () => {
    if (!selectedRequest) return;
    if (!approver) {
      toast({ title: "Approver identity required", status: "warning" });
      return;
    }

    setIsSubmittingDecision(true);
    try {
      if (decision === "approved") {
        await onApprove(selectedRequest.id, approver, comment);
      } else {
        await onReject(selectedRequest.id, approver, comment);
      }
      setApprover("");
      setComment("");
      onClose();
      toast({ title: `Request ${decision}`, status: "success" });
    } catch (error) {
      toast({ title: "Unable to submit decision", status: "error" });
    } finally {
      setIsSubmittingDecision(false);
    }
  };

  const renderTime = (isoDate: string) => formatDistanceToNow(new Date(isoDate), { addSuffix: true });

  const handleCopyCredentials = async (request: BreakGlassRequest) => {
    const command = buildCliCommand(request);
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(command);
        toast({ title: "CLI command copied", description: "Paste this into your terminal to acquire credentials.", status: "success" });
      } else {
        throw new Error("clipboard unavailable");
      }
    } catch (error) {
      toast({ title: "Clipboard unavailable", description: command, status: "info" });
    }
  };

  return (
    <>
      <Box bg="white" rounded="lg" shadow="lg" overflowX="auto" p={4} borderWidth="1px" borderColor="gray.200">
        {isLoading ? (
          <HStack justify="center" minH="120px">
            <Spinner size="lg" />
          </HStack>
        ) : (
          <Table variant="simple">
            <Thead>
              <Tr>
                <Th>Requester</Th>
                <Th>Provider</Th>
                <Th>Account</Th>
                <Th>Project</Th>
                <Th>Role</Th>
                <Th>Status</Th>
                <Th>Requested</Th>
                <Th>Actions</Th>
              </Tr>
            </Thead>
            <Tbody>
              {requests.length === 0 && (
                <Tr>
                  <Td colSpan={8}>
                    <Text textAlign="center" color="gray.400">
                      Nothing to review yet.
                    </Text>
                  </Td>
                </Tr>
              )}
              {requests.map((request) => (
                <Tr key={request.id}>
                  <Td>{request.requester}</Td>
                  <Td textTransform="uppercase">{request.cloud_provider}</Td>
                  <Td>{request.account_id}</Td>
                  <Td>{request.project}</Td>
                  <Td>{request.requested_role}</Td>
                  <Td>
                    <Badge colorScheme={statusColor[request.status]}>{request.status}</Badge>
                  </Td>
                  <Td>{renderTime(request.created_at)}</Td>
                  <Td>
                    <HStack>
                      <Button size="sm" colorScheme="green" variant="outline" isDisabled={request.status !== "pending"} onClick={() => openDecisionModal(request, "approved")}>
                        Approve
                      </Button>
                      <Button size="sm" colorScheme="red" variant="outline" isDisabled={request.status !== "pending"} onClick={() => openDecisionModal(request, "rejected")}>
                        Reject
                      </Button>
                      {request.status === "approved" && (
                        <Tooltip label="Copy ready-to-run CLI command">
                          <Button size="sm" colorScheme="blue" onClick={() => handleCopyCredentials(request)}>
                            CLI creds
                          </Button>
                        </Tooltip>
                      )}
                    </HStack>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        )}
      </Box>

      <Modal isOpen={isOpen} onClose={onClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader textTransform="capitalize">{decision} access</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4} align="stretch">
              <Text fontWeight="semibold">{selectedRequest?.project}</Text>
              <Input placeholder="approver@company.com" value={approver} onChange={(event) => setApprover(event.target.value)} />
              <Textarea placeholder="Decision notes (optional)" value={comment} onChange={(event) => setComment(event.target.value)} />
            </VStack>
          </ModalBody>
          <ModalFooter>
            <HStack spacing={3}>
              <Button variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button colorScheme={decision === "approved" ? "green" : "red"} onClick={handleDecision} isLoading={isSubmittingDecision}>
                {decision === "approved" ? "Approve" : "Reject"}
              </Button>
            </HStack>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
