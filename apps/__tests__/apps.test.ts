import fs from "node:fs";
import jsyaml from "js-yaml";

type FormField = {
  type: "random";
  required: boolean;
};

interface AppConfig {
  id: string;
  port: number;
  categories: string[];
  requirements?: {
    ports?: number[];
  };
  name: string;
  description: string;
  version?: string;
  tipi_version: number;
  short_desc: string;
  author: string;
  source: string;
  available: boolean;
  form_fields?: FormField[];
  supported_architectures: string[];
  dynamic_config: boolean;
  created_at: number;
  updated_at: number;
}

const networkExceptions = [
  "matter-server",
  "mdns-repeater",
  "pihole",
  "tailscale",
  "homeassistant",
  "plex",
  "zerotier",
  "gladys",
  "scrypted",
  "homebridge",
  "cloudflared",
  "beszel-agent",
  "watchyourlan",
  "qbittorrent-nordvpn",
];
type ComposeService = {
  image?: string;
  container_name?: string;
  networks?: string[];
  labels?: Record<string, string>;
  "x-runtipi"?: { is_main?: boolean };
};

type ComposeFile = {
  services: Record<string, ComposeService>;
  "x-runtipi"?: { schema_version?: number };
};

const loadCompose = (appId: string): ComposeFile => jsyaml.load(fs.readFileSync(`./apps/${appId}/docker-compose.yml`, "utf8")) as ComposeFile;

const isXRuntipiCompose = (appId: string): boolean => Boolean(loadCompose(appId)["x-runtipi"]);

const getMainService = (appId: string): ComposeService | undefined => {
  const services = Object.values(loadCompose(appId).services);
  return services.find((s) => s.container_name === appId) ?? services.find((s) => s["x-runtipi"]?.is_main);
};

const getAppConfigs = (): AppConfig[] => {
  const apps: AppConfig[] = [];

  const appsDir = fs.readdirSync("./apps");

  for (const app of appsDir) {
    const path = `./apps/${app}/config.json`;

    if (fs.existsSync(path)) {
      const configFile = fs.readFileSync(path).toString();

      try {
        const config: AppConfig = JSON.parse(configFile);
        if (config.available) {
          apps.push(config);
        }
      } catch (e) {
        console.error("Error parsing config file", app);
      }
    }
  }

  return apps;
};

describe("App configs", () => {
  it("Get app config should return at least one app", () => {
    const apps = getAppConfigs();

    expect(apps.length).toBeGreaterThan(0);
  });

  describe("Each app should have an id", () => {
    const apps = getAppConfigs();

    for (const app of apps) {
      test(app.id, () => {
        expect(app.id).toBeDefined();
      });
    }
  });

  describe("Each app should have a md description", () => {
    const apps = getAppConfigs();

    for (const app of apps) {
      test(app.id, () => {
        const path = `./apps/${app.id}/metadata/description.md`;

        if (fs.existsSync(path)) {
          const description = fs.readFileSync(path).toString();
          expect(description).toBeDefined();
        } else {
          expect(true).toBe(false);
        }
      });
    }
  });

  describe("Each app should have categories defined as an array", () => {
    const apps = getAppConfigs();

    for (const app of apps) {
      test(app.id, () => {
        expect(app.categories).toBeDefined();
        expect(app.categories).toBeInstanceOf(Array);
      });
    }
  });

  describe("Each app should have a name", () => {
    const apps = getAppConfigs();

    for (const app of apps) {
      test(app.id, () => {
        expect(app.name).toBeDefined();
      });
    }
  });

  describe("Each app should have a description", () => {
    const apps = getAppConfigs();

    for (const app of apps) {
      test(app.id, () => {
        expect(app.description).toBeDefined();
      });
    }
  });

  describe("Each app should have a supported architecture", () => {
    const apps = getAppConfigs();

    for (const app of apps) {
      test(app.id, () => {
        expect(app.supported_architectures).toBeDefined();
        expect(app.supported_architectures).toBeInstanceOf(Array);
      });
    }
  });

  test("Each app should have a different port", () => {
    const appConfigs = getAppConfigs();
    const ports = appConfigs.map((app) => app.port).filter(Boolean);
    expect(new Set(ports).size).toBe(ports.length);
  });

  test("Each app should have a unique id", () => {
    const appConfigs = getAppConfigs();
    const ids = appConfigs.map((app) => app.id);
    expect(new Set(ids).size).toBe(appConfigs.length);
  });

  describe("Each app should have a version", () => {
    const apps = getAppConfigs();

    for (const app of apps) {
      test(app.id, () => {
        expect(app.version).toBeDefined();
        expect(app.tipi_version).toBeDefined();
        expect(app.tipi_version).toBeGreaterThan(0);
      });
    }
  });

  describe("Each app should have a docker-compose file beside it", () => {
    const apps = getAppConfigs();

    for (const app of apps) {
      test(app.id, () => {
        expect(fs.existsSync(`./apps/${app.id}/docker-compose.yml`)).toBe(true);
      });
    }
  });

  describe("Each app should have a metadata folder beside it", () => {
    const apps = getAppConfigs();

    for (const app of apps) {
      test(app.id, () => {
        expect(fs.existsSync(`./apps/${app.id}/metadata`)).toBe(true);
      });
    }
  });

  describe("Each app should have a file named logo.jpg in the metadata folder", () => {
    const apps = getAppConfigs();

    for (const app of apps) {
      test(app.id, () => {
        expect(fs.existsSync(`./apps/${app.id}/metadata/logo.jpg`)).toBe(true);
      });
    }
  });

  describe("Each app should have a main service", () => {
    const apps = getAppConfigs();

    for (const app of apps) {
      test(app.id, () => {
        // Ancien format : container_name === id. Format x-runtipi : x-runtipi.is_main.
        expect(getMainService(app.id)).toBeDefined();
      });
    }
  });

  describe("Each app should have the same version in config.json and docker-compose.yml", () => {
    // Apps qui suivent l'image :latest tout en affichant une version dans config.json
    const exceptions = ["revolt", "jellyfin", "keygen", "palworld"];
    const apps = getAppConfigs().filter((app) => !exceptions.includes(app.id));

    for (const app of apps) {
      test(app.id, () => {
        const mainService = getMainService(app.id);

        expect(mainService).toBeDefined();
        expect(mainService!.image).toBeDefined();

        const version = mainService!.image!.split(":")[1];

        expect(version).toContain(app.version);
      });
    }
  });

  describe("Each legacy app should have network tipi_main_network", () => {
    // Le format x-runtipi laisse Runtipi gérer le réseau
    const apps = getAppConfigs().filter((app) => !isXRuntipiCompose(app.id));

    for (const app of apps) {
      test(app.id, () => {
        if (!networkExceptions.includes(app.id)) {
          const dockerCompose = loadCompose(app.id);

          expect(dockerCompose.services[app.id]).toBeDefined();
          expect(dockerCompose.services[app.id].networks).toBeDefined();
        }
      });
    }
  });

  describe("Each legacy app should have label runtipi.managed=true", () => {
    // Le format x-runtipi laisse Runtipi ajouter ses labels
    const apps = getAppConfigs().filter((app) => !isXRuntipiCompose(app.id));

    for (const app of apps) {
      test(app.id, () => {
        const services = loadCompose(app.id).services;
        const labelDoesNotExist = Object.keys(services).some((service) => {
          const labels = services[service].labels || {};
          return !labels["runtipi.managed"];
        });

        expect(labelDoesNotExist).toBe(false);
      });
    }
  });

  describe("All form fields with type random should not be marked as required", () => {
    const configs = getAppConfigs();

    for (const config of configs) {
      const formFields = config.form_fields;
      if (formFields) {
        for (const field of formFields) {
          if (field.type === "random") {
            test(config.id, () => {
              expect(Boolean(field.required)).toBe(false);
            });
          }
        }
      }
    }
  });

  describe("All apps should have a createdAt field", () => {
    const apps = getAppConfigs();

    for (const app of apps) {
      test(app.id, () => {
        expect(app.created_at).toBeDefined();
        expect(app.created_at).toBeGreaterThan(0);
        expect(app.created_at).toBeLessThan(Date.now());
        expect(new Date(app.created_at).getFullYear()).toBeGreaterThanOrEqual(2023);
      });
    }
  });

  describe("All apps should have an updatedAt field", () => {
    const apps = getAppConfigs();

    for (const app of apps) {
      test(app.id, () => {
        expect(app.updated_at).toBeDefined();
        expect(app.updated_at).toBeGreaterThan(0);
        expect(app.updated_at).toBeLessThan(Date.now());
        expect(new Date(app.updated_at).getFullYear()).toBeGreaterThanOrEqual(2023);
      });
    }
  });
});
