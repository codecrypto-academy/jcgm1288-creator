/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * IDL can be found at `target/idl/sc.json`.
 */
export type Sc = {
  "address": "6YrF8HiZeC3VSGZWHvYyfKsPyLTqdMJdnpcbnBbVijRo",
  "metadata": {
    "name": "sc",
    "version": "0.1.0",
    "spec": "0.1.0",
    "description": "Created with Anchor"
  },
  "instructions": [
    {
      "name": "approveActor",
      "discriminator": [
        52,
        169,
        14,
        217,
        98,
        242,
        219,
        202
      ],
      "accounts": [
        {
          "name": "programConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "actorAccount",
          "writable": true
        },
        {
          "name": "authority",
          "writable": true,
          "signer": true,
          "relations": [
            "programConfig"
          ]
        }
      ],
      "args": []
    },
    {
      "name": "createMilkBatch",
      "discriminator": [
        163,
        215,
        205,
        144,
        193,
        186,
        74,
        34
      ],
      "accounts": [
        {
          "name": "programConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "milkBatch",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  109,
                  105,
                  108,
                  107,
                  95,
                  98,
                  97,
                  116,
                  99,
                  104
                ]
              },
              {
                "kind": "account",
                "path": "wallet"
              },
              {
                "kind": "account",
                "path": "program_config.next_batch_id",
                "account": "programConfig"
              }
            ]
          }
        },
        {
          "name": "actorAccount",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "wallet"
              }
            ]
          }
        },
        {
          "name": "wallet",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "farmName",
          "type": "string"
        },
        {
          "name": "volumeLiters",
          "type": "u64"
        },
        {
          "name": "fatPercentage",
          "type": "u8"
        },
        {
          "name": "creationTempCelsius",
          "type": "i8"
        }
      ]
    },
    {
      "name": "distributeBatch",
      "discriminator": [
        75,
        80,
        138,
        222,
        195,
        82,
        91,
        34
      ],
      "accounts": [
        {
          "name": "milkBatch",
          "writable": true
        },
        {
          "name": "actorAccount",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "wallet"
              }
            ]
          }
        },
        {
          "name": "wallet",
          "writable": true,
          "signer": true
        }
      ],
      "args": []
    },
    {
      "name": "initialize",
      "discriminator": [
        175,
        175,
        109,
        31,
        13,
        152,
        155,
        237
      ],
      "accounts": [
        {
          "name": "programConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "authority",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "issueCertificate",
      "discriminator": [
        61,
        197,
        55,
        28,
        159,
        18,
        132,
        128
      ],
      "accounts": [
        {
          "name": "programConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "milkBatch",
          "writable": true
        },
        {
          "name": "certificate",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  101,
                  114,
                  116,
                  105,
                  102,
                  105,
                  99,
                  97,
                  116,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "milk_batch.id",
                "account": "milkBatch"
              },
              {
                "kind": "account",
                "path": "program_config.next_certificate_id",
                "account": "programConfig"
              }
            ]
          }
        },
        {
          "name": "actorAccount",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "wallet"
              }
            ]
          }
        },
        {
          "name": "wallet",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "certType",
          "type": "string"
        },
        {
          "name": "ipfsHash",
          "type": "string"
        },
        {
          "name": "expiryDate",
          "type": "i64"
        }
      ]
    },
    {
      "name": "processUhtAndPackage",
      "discriminator": [
        7,
        209,
        163,
        160,
        135,
        245,
        212,
        205
      ],
      "accounts": [
        {
          "name": "milkBatch",
          "writable": true
        },
        {
          "name": "actorAccount",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "wallet"
              }
            ]
          }
        },
        {
          "name": "wallet",
          "writable": true,
          "signer": true
        }
      ],
      "args": []
    },
    {
      "name": "receiveAtPlant",
      "discriminator": [
        229,
        250,
        44,
        186,
        174,
        165,
        13,
        244
      ],
      "accounts": [
        {
          "name": "milkBatch",
          "writable": true
        },
        {
          "name": "actorAccount",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "wallet"
              }
            ]
          }
        },
        {
          "name": "wallet",
          "writable": true,
          "signer": true
        }
      ],
      "args": []
    },
    {
      "name": "recordTelemetry",
      "discriminator": [
        42,
        253,
        255,
        103,
        185,
        29,
        208,
        94
      ],
      "accounts": [
        {
          "name": "telemetryEvent",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  116,
                  101,
                  108,
                  101,
                  109,
                  101,
                  116,
                  114,
                  121
                ]
              },
              {
                "kind": "account",
                "path": "milk_batch.id",
                "account": "milkBatch"
              },
              {
                "kind": "account",
                "path": "milk_batch.event_count",
                "account": "milkBatch"
              }
            ]
          }
        },
        {
          "name": "milkBatch",
          "writable": true
        },
        {
          "name": "actorAccount",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "wallet"
              }
            ]
          }
        },
        {
          "name": "wallet",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "gpsLocation",
          "type": "string"
        },
        {
          "name": "temperatureCelsius",
          "type": "i8"
        }
      ]
    },
    {
      "name": "registerActor",
      "discriminator": [
        113,
        25,
        196,
        156,
        92,
        79,
        15,
        151
      ],
      "accounts": [
        {
          "name": "actorAccount",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "wallet"
              }
            ]
          }
        },
        {
          "name": "wallet",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "name",
          "type": "string"
        },
        {
          "name": "role",
          "type": {
            "defined": {
              "name": "actorRole"
            }
          }
        }
      ]
    },
    {
      "name": "revokeCertificate",
      "discriminator": [
        236,
        5,
        130,
        119,
        9,
        164,
        130,
        122
      ],
      "accounts": [
        {
          "name": "certificate",
          "writable": true
        },
        {
          "name": "actorAccount",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "wallet"
              }
            ]
          }
        },
        {
          "name": "wallet",
          "writable": true,
          "signer": true
        }
      ],
      "args": [
        {
          "name": "reason",
          "type": "string"
        }
      ]
    },
    {
      "name": "transferCustody",
      "discriminator": [
        183,
        149,
        207,
        218,
        216,
        15,
        178,
        48
      ],
      "accounts": [
        {
          "name": "milkBatch",
          "writable": true
        },
        {
          "name": "actorAccount",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "wallet"
              }
            ]
          }
        },
        {
          "name": "wallet",
          "writable": true,
          "signer": true
        }
      ],
      "args": [
        {
          "name": "newOwner",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "transferPartialCustody",
      "discriminator": [
        87,
        155,
        254,
        22,
        164,
        103,
        104,
        169
      ],
      "accounts": [
        {
          "name": "programConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "milkBatch",
          "writable": true
        },
        {
          "name": "newMilkBatch",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  109,
                  105,
                  108,
                  107,
                  95,
                  98,
                  97,
                  116,
                  99,
                  104
                ]
              },
              {
                "kind": "account",
                "path": "wallet"
              },
              {
                "kind": "account",
                "path": "program_config.next_batch_id",
                "account": "programConfig"
              }
            ]
          }
        },
        {
          "name": "actorAccount",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "wallet"
              }
            ]
          }
        },
        {
          "name": "wallet",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "newOwner",
          "type": "pubkey"
        },
        {
          "name": "volumeToTransfer",
          "type": "u64"
        }
      ]
    },
    {
      "name": "uploadLabResults",
      "discriminator": [
        248,
        134,
        221,
        160,
        146,
        87,
        181,
        222
      ],
      "accounts": [
        {
          "name": "milkBatch",
          "writable": true
        },
        {
          "name": "actorAccount",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "wallet"
              }
            ]
          }
        },
        {
          "name": "wallet",
          "writable": true,
          "signer": true
        }
      ],
      "args": [
        {
          "name": "ipfsHash",
          "type": "string"
        },
        {
          "name": "passed",
          "type": "bool"
        }
      ]
    }
  ],
  "accounts": [
    {
      "name": "actor",
      "discriminator": [
        46,
        77,
        47,
        204,
        204,
        54,
        34,
        88
      ]
    },
    {
      "name": "certificate",
      "discriminator": [
        202,
        229,
        222,
        220,
        116,
        20,
        74,
        67
      ]
    },
    {
      "name": "milkBatch",
      "discriminator": [
        81,
        179,
        43,
        233,
        64,
        1,
        88,
        28
      ]
    },
    {
      "name": "programConfig",
      "discriminator": [
        196,
        210,
        90,
        231,
        144,
        149,
        140,
        63
      ]
    },
    {
      "name": "telemetryEvent",
      "discriminator": [
        220,
        167,
        194,
        135,
        68,
        127,
        147,
        17
      ]
    }
  ],
  "events": [
    {
      "name": "batchRejected",
      "discriminator": [
        189,
        100,
        220,
        26,
        15,
        234,
        58,
        66
      ]
    },
    {
      "name": "batchStatusChanged",
      "discriminator": [
        206,
        91,
        111,
        238,
        111,
        6,
        187,
        131
      ]
    },
    {
      "name": "certificateIssued",
      "discriminator": [
        62,
        59,
        26,
        207,
        181,
        234,
        201,
        52
      ]
    },
    {
      "name": "certificateRevoked",
      "discriminator": [
        99,
        180,
        224,
        20,
        200,
        221,
        133,
        47
      ]
    },
    {
      "name": "coldChainAlert",
      "discriminator": [
        35,
        254,
        8,
        125,
        68,
        246,
        129,
        219
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "unauthorized",
      "msg": "El actor no tiene el rol autorizado para esta acción."
    },
    {
      "code": 6001,
      "name": "notCurrentOwner",
      "msg": "No eres el custodio actual del lote."
    },
    {
      "code": 6002,
      "name": "invalidState",
      "msg": "El lote no se encuentra en el estado requerido."
    },
    {
      "code": 6003,
      "name": "unauthorizedAdmin",
      "msg": "Solo la cuenta master puede aprobar usuarios."
    },
    {
      "code": 6004,
      "name": "notActive",
      "msg": "El usuario no ha sido aprobado o esta desactivado."
    },
    {
      "code": 6005,
      "name": "invalidVolume",
      "msg": "El volumen a transferir debe ser mayor a 0 y menor al volumen total del lote."
    }
  ],
  "types": [
    {
      "name": "actor",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "wallet",
            "type": "pubkey"
          },
          {
            "name": "name",
            "type": "string"
          },
          {
            "name": "role",
            "type": {
              "defined": {
                "name": "actorRole"
              }
            }
          },
          {
            "name": "isActive",
            "type": "bool"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "actorRole",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "dairyFarmer"
          },
          {
            "name": "transporter"
          },
          {
            "name": "uhtProcessor"
          },
          {
            "name": "qualityLab"
          },
          {
            "name": "distributor"
          },
          {
            "name": "authority"
          }
        ]
      }
    },
    {
      "name": "batchRejected",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "batchId",
            "type": "u64"
          },
          {
            "name": "reason",
            "type": "string"
          },
          {
            "name": "labPubkey",
            "type": "pubkey"
          }
        ]
      }
    },
    {
      "name": "batchStatus",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "rawMilkStored"
          },
          {
            "name": "inTransit"
          },
          {
            "name": "plantReceived"
          },
          {
            "name": "uhtProcessed"
          },
          {
            "name": "labTested"
          },
          {
            "name": "packaged"
          },
          {
            "name": "distributed"
          },
          {
            "name": "rejected"
          }
        ]
      }
    },
    {
      "name": "batchStatusChanged",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "batchId",
            "type": "u64"
          },
          {
            "name": "newStatus",
            "type": {
              "defined": {
                "name": "batchStatus"
              }
            }
          },
          {
            "name": "timestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "certificate",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "id",
            "type": "u64"
          },
          {
            "name": "batchId",
            "type": "u64"
          },
          {
            "name": "certificateType",
            "type": "string"
          },
          {
            "name": "issuer",
            "type": "pubkey"
          },
          {
            "name": "documentHash",
            "type": "string"
          },
          {
            "name": "issuedDate",
            "type": "i64"
          },
          {
            "name": "expiryDate",
            "type": "i64"
          },
          {
            "name": "status",
            "type": {
              "defined": {
                "name": "certificateStatus"
              }
            }
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "certificateIssued",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "certificateId",
            "type": "u64"
          },
          {
            "name": "batchId",
            "type": "u64"
          },
          {
            "name": "certificateType",
            "type": "string"
          },
          {
            "name": "issuer",
            "type": "pubkey"
          },
          {
            "name": "timestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "certificateRevoked",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "certificateId",
            "type": "u64"
          },
          {
            "name": "batchId",
            "type": "u64"
          },
          {
            "name": "reason",
            "type": "string"
          },
          {
            "name": "revoker",
            "type": "pubkey"
          },
          {
            "name": "timestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "certificateStatus",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "valid"
          },
          {
            "name": "expired"
          },
          {
            "name": "revoked"
          }
        ]
      }
    },
    {
      "name": "coldChainAlert",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "batchId",
            "type": "u64"
          },
          {
            "name": "recordedTemp",
            "type": "i8"
          },
          {
            "name": "location",
            "type": "string"
          },
          {
            "name": "timestamp",
            "type": "i64"
          },
          {
            "name": "message",
            "type": "string"
          }
        ]
      }
    },
    {
      "name": "milkBatch",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "id",
            "type": "u64"
          },
          {
            "name": "farmer",
            "type": "pubkey"
          },
          {
            "name": "currentOwner",
            "type": "pubkey"
          },
          {
            "name": "farmName",
            "type": "string"
          },
          {
            "name": "volumeLiters",
            "type": "u64"
          },
          {
            "name": "fatPercentage",
            "type": "u8"
          },
          {
            "name": "creationTempCelsius",
            "type": "i8"
          },
          {
            "name": "dateCreated",
            "type": "i64"
          },
          {
            "name": "status",
            "type": {
              "defined": {
                "name": "batchStatus"
              }
            }
          },
          {
            "name": "eventCount",
            "type": "u32"
          },
          {
            "name": "certificateCount",
            "type": "u32"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "programConfig",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "nextBatchId",
            "type": "u64"
          },
          {
            "name": "nextCertificateId",
            "type": "u64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "telemetryEvent",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "batchId",
            "type": "u64"
          },
          {
            "name": "actor",
            "type": "pubkey"
          },
          {
            "name": "gpsLocation",
            "type": "string"
          },
          {
            "name": "temperatureCelsius",
            "type": "i8"
          },
          {
            "name": "timestamp",
            "type": "i64"
          },
          {
            "name": "isAlert",
            "type": "bool"
          }
        ]
      }
    }
  ]
};
