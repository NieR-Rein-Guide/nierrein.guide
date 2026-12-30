"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import LoadingState from "@components/LoadingState";

export default function Loading(): JSX.Element {
  return (
    <Layout>
      <LoadingState message="Loading..." />
    </Layout>
  );
}
