import type { Service, OrderData } from "@shared/schema";

export interface IStorage {
  getServices(): Promise<Service[]>;
  getService(id: string): Promise<Service | undefined>;
  getOrders(): Promise<OrderData[]>;
  getOrder(id: string): Promise<OrderData | undefined>;
}

class InMemoryStorage implements IStorage {
  async getServices(): Promise<Service[]> {
    return [];
  }

  async getService(_id: string): Promise<Service | undefined> {
    return undefined;
  }

  async getOrders(): Promise<OrderData[]> {
    return [];
  }

  async getOrder(_id: string): Promise<OrderData | undefined> {
    return undefined;
  }
}

export const storage = new InMemoryStorage();
