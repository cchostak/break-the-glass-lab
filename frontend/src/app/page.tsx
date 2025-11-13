"use client";

import { ArrowForwardIcon } from "@chakra-ui/icons";
import {
  Box,
  Button,
  Container,
  Heading,
  SimpleGrid,
  Stack,
  Text,
} from "@chakra-ui/react";
import Link from "next/link";

const cards = [
  {
    title: "Submit a break-glass request",
    description: "For responders who need temporary elevated access. Walk through a guided form and track approval status with live updates.",
    href: "/request",
    cta: "Open requester view",
  },
  {
    title: "Review and approve",
    description: "For security, SRE, or IAM admins. Review pending requests, add decisions, and hand back CLI credentials in one console.",
    href: "/admin",
    cta: "Open admin console",
  },
];

export default function HomePage() {
  return (
    <Container maxW="6xl" py={16}>
      <Stack spacing={6} textAlign="center" mb={12}>
        <Heading size="2xl">Break the Glass</Heading>
        <Text fontSize="lg" color="gray.600">
          Coordinate emergency access across AWS, GCP, and Azure with auditable approvals and automated CLI-ready credentials.
        </Text>
      </Stack>

      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={8}>
        {cards.map((card) => (
          <Box key={card.title} p={8} bg="white" rounded="xl" shadow="lg" borderWidth="1px" borderColor="gray.200" textAlign="left">
            <Heading size="md" mb={3}>
              {card.title}
            </Heading>
            <Text color="gray.600" mb={6}>
              {card.description}
            </Text>
            <Button as={Link} href={card.href} colorScheme="teal" rightIcon={<ArrowForwardIcon />}>
              {card.cta}
            </Button>
          </Box>
        ))}
      </SimpleGrid>
    </Container>
  );
}
