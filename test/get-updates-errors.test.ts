/**
 * GET_UPDATES failures must surface as failures, never as an empty chain.
 *
 * Before this, fetchNigoriSettings swallowed every error and returned null,
 * and no reader checked the response's errorCode. An unreachable or throttled
 * server therefore looked exactly like a chain with no Nigori or no records.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { create, toBinary } from "@bufbuild/protobuf";
import {
  ClientToServerResponseSchema,
  GetUpdatesResponseSchema,
} from "../src/proto/generated/sync_pb.js";
import { SyncEntitySchema } from "../src/proto/generated/sync_entity_pb.js";
import { EntitySpecificsSchema } from "../src/proto/generated/entity_specifics_pb.js";
import { NigoriSpecificsSchema } from "../src/proto/generated/nigori_specifics_pb.js";
import { fetchNigoriSettings, type SyncClientOptions } from "../src/sync/client.js";
import { fetchPasswords } from "../src/password/read.js";

const options: SyncClientOptions = {
  serverUrl: "https://sync.test/v2",
  serviceKey: "key",
  clientId: "00".repeat(32),
  authToken: "token",
};

type ResponseInit = Parameters<typeof create<typeof ClientToServerResponseSchema>>[1];

function serverAnswers(init: ResponseInit, status = 200) {
  const body = toBinary(ClientToServerResponseSchema, create(ClientToServerResponseSchema, init));
  vi.stubGlobal("fetch", vi.fn(async () => new Response(body, { status })));
}

const nigoriEntity = create(SyncEntitySchema, {
  specifics: create(EntitySpecificsSchema, {
    specificsVariant: {
      case: "nigori",
      value: create(NigoriSpecificsSchema, { customPassphraseKeyDerivationMethod: 1, passphraseType: 4 }),
    },
  }),
});

afterEach(() => vi.unstubAllGlobals());

describe("fetchNigoriSettings", () => {
  it("returns the settings when the chain has a Nigori", async () => {
    serverAnswers({ errorCode: 0, getUpdates: create(GetUpdatesResponseSchema, { entries: [nigoriEntity] }) });
    await expect(fetchNigoriSettings(options)).resolves.toMatchObject({ keyDerivationMethod: 1, passphraseType: 4 });
  });

  it("returns null only when the server answered and the chain has no Nigori", async () => {
    serverAnswers({ errorCode: 0, getUpdates: create(GetUpdatesResponseSchema, { entries: [] }) });
    await expect(fetchNigoriSettings(options)).resolves.toBeNull();
  });

  it("throws when the server reports an error code", async () => {
    serverAnswers({ errorCode: 3, errorMessage: "throttled" });
    await expect(fetchNigoriSettings(options)).rejects.toThrow("Server error code 3: throttled");
  });

  it("throws on an HTTP error", async () => {
    serverAnswers({}, 503);
    await expect(fetchNigoriSettings(options)).rejects.toThrow(/HTTP error: 503/);
  });

  it("throws when the server cannot be reached", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
    await expect(fetchNigoriSettings(options)).rejects.toThrow("Failed to fetch");
  });
});

describe("fetchPasswords", () => {
  const key = new Uint8Array(16);

  it("reports a server error code as a failure, not as an empty list", async () => {
    serverAnswers({ errorCode: 2, errorMessage: "transient" });
    await expect(fetchPasswords(options, key, key)).resolves.toMatchObject({
      success: false,
      error: "Server error code 2: transient",
    });
  });

  it("still reports a successful empty answer as success", async () => {
    serverAnswers({ errorCode: 0, getUpdates: create(GetUpdatesResponseSchema, { entries: [] }) });
    await expect(fetchPasswords(options, key, key)).resolves.toMatchObject({ success: true, passwords: [] });
  });
});
