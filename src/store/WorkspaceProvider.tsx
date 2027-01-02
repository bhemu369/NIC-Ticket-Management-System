"use client";

import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { createWorkspaceStore } from "./store.ts";

export function WorkspaceProvider({ children }: { children: ReactNode }) {
	const [store] = useState(createWorkspaceStore);
	return <Provider store={store}>{children}</Provider>;
}
