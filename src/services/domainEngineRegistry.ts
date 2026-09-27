/**
 * Domain Engine Registry
 * Pluggable registry defining clean contracts between Nexora Core and future domain-specific engines:
 * - Nexora Code Studio (Java, C, C++, Python, JS)
 * - DSA Algorithm Visualizer
 * - DBMS / SQL Sandbox
 * - AIML Workspace
 * - Digital Logic Studio (DLCA)
 * - EEE Electronics Lab
 * - Physics / Mathematics Simulations
 */

import type { DomainEnginePlugin } from '../types';

class DomainEngineRegistry {
  private engines: Map<string, DomainEnginePlugin> = new Map();

  /**
   * Registers a domain engine plugin.
   */
  public register(plugin: DomainEnginePlugin): void {
    if (!plugin.domainId) {
      throw new Error('Cannot register domain engine without a valid domainId.');
    }

    if (this.engines.has(plugin.domainId)) {
      console.warn(`[DomainEngineRegistry] Overwriting existing plugin for domain: "${plugin.domainId}"`);
    }

    this.engines.set(plugin.domainId, plugin);
    console.log(`[DomainEngineRegistry] Registered engine: ${plugin.displayName} (${plugin.domainId}) v${plugin.version}`);
  }

  /**
   * Retrieves a domain engine plugin by identifier.
   */
  public get(domainId: string): DomainEnginePlugin | undefined {
    return this.engines.get(domainId);
  }

  /**
   * Checks whether a domain engine is currently registered.
   */
  public has(domainId: string): boolean {
    return this.engines.has(domainId);
  }

  /**
   * Unregisters an engine.
   */
  public unregister(domainId: string): boolean {
    return this.engines.delete(domainId);
  }

  /**
   * Lists all currently registered domain engines.
   */
  public listAll(): DomainEnginePlugin[] {
    return Array.from(this.engines.values());
  }

  /**
   * Clears all registered engines (useful for test resets).
   */
  public clear(): void {
    this.engines.clear();
  }
}

export const domainEngineRegistry = new DomainEngineRegistry();
