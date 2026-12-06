/** O mínimo das APIs Web Serial, WebUSB e Web Bluetooth que a impressão usa (o TypeScript ainda não traz esses tipos). */
export interface PortaSerial {
  open(o: { baudRate: number }): Promise<void>;
  readable: unknown;
  writable: WritableStream<Uint8Array> | null;
  getInfo(): { usbVendorId?: number };
}
export interface Serial { getPorts(): Promise<PortaSerial[]>; requestPort(): Promise<PortaSerial> }

export interface EndpointUsb { endpointNumber: number; direction: "in" | "out"; type: string }
export interface InterfaceUsb { interfaceNumber: number; claimed: boolean; alternate: { interfaceClass: number; endpoints: EndpointUsb[] } }
export interface DispositivoUsb {
  productName?: string;
  opened: boolean;
  configuration: { interfaces: InterfaceUsb[] } | null;
  open(): Promise<void>;
  selectConfiguration(n: number): Promise<void>;
  claimInterface(n: number): Promise<void>;
  transferOut(endpoint: number, dados: Uint8Array): Promise<unknown>;
}
export interface Usb { getDevices(): Promise<DispositivoUsb[]>; requestDevice(o: { filters: object[] }): Promise<DispositivoUsb> }

export interface CaracteristicaBle {
  properties: { write: boolean; writeWithoutResponse: boolean };
  writeValue(d: Uint8Array): Promise<void>;
  writeValueWithoutResponse?(d: Uint8Array): Promise<void>;
}
interface ServicoBle { getCharacteristics(): Promise<CaracteristicaBle[]> }
export interface DispositivoBle {
  name?: string;
  gatt?: { connected: boolean; connect(): Promise<{ getPrimaryServices(): Promise<ServicoBle[]> }> };
}
export interface Bluetooth {
  requestDevice(o: { acceptAllDevices: boolean; optionalServices: string[] }): Promise<DispositivoBle>;
  getDevices?(): Promise<DispositivoBle[]>;
}

export const apis = () => navigator as Navigator & { serial?: Serial; usb?: Usb; bluetooth?: Bluetooth };
