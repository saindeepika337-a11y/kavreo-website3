import React from "react";
/** Expands async (server) components into plain elements so they can be rendered by the client test renderer, like Next does on the server. */
export async function resolve(node: unknown): Promise<React.ReactNode> {
  const n = await node;
  if (Array.isArray(n)) return Promise.all(n.map(resolve));
  if (!React.isValidElement(n)) return n as React.ReactNode;
  const el = n as React.ReactElement<{ children?: unknown }>;
  if (typeof el.type === "function" && el.type.constructor.name === "AsyncFunction") return resolve((el.type as (p: unknown) => Promise<unknown>)(el.props));
  if (el.props && el.props.children !== undefined) {
    const kids = await resolve(el.props.children);
    return React.cloneElement(el, undefined, ...(Array.isArray(kids) ? kids : [kids]));
  }
  return el;
}
