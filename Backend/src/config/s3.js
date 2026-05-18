// const {
//   CreateBucketCommand,
//   HeadBucketCommand,
//   PutBucketCorsCommand,
//   S3Client,
// } = require("@aws-sdk/client-s3");

// const { env } = require("./env");

// const s3Config = new S3Client({
//   endpoint: env.S3_ENDPOINT,
//   region: env.S3_REGION,
//   credentials: {
//     accessKeyId: env.S3_ACCESS_KEY_ID,
//     secretAccessKey: env.S3_SECRET_ACCESS_KEY,
//   },
//   forcePathStyle: env.S3_FORCE_PATH_STYLE,
//   requestChecksumCalculation: "WHEN_REQUIRED",
//   responseChecksumValidation: "WHEN_REQUIRED",
// });

// async function ensureBucketExists() {
//   try {
//     await s3Config.send(new HeadBucketCommand({ Bucket: env.S3_BUCKET }));
//   } catch {
//     await s3Config.send(new CreateBucketCommand({ Bucket: env.S3_BUCKET }));
//   }

//   await s3Config.send(
//     new PutBucketCorsCommand({
//       Bucket: env.S3_BUCKET,
//       CORSConfiguration: {
//         CORSRules: [
//           {
//             AllowedHeaders: ["*"],
//             AllowedMethods: ["GET", "PUT"],
//             AllowedOrigins: [env.FRONTEND_URL],
//             ExposeHeaders: ["ETag"],
//             MaxAgeSeconds: 3000,
//           },
//         ],
//       },
//     }),
//   );
// }

// module.exports = { s3Config, ensureBucketExists };

const {
  CreateBucketCommand,
  HeadBucketCommand,
  S3Client,
} = require("@aws-sdk/client-s3");

const { env } = require("./env");

const s3Config = new S3Client({
  endpoint: env.S3_ENDPOINT,
  region: env.S3_REGION,
  credentials: {
    accessKeyId: env.S3_ACCESS_KEY_ID,
    secretAccessKey: env.S3_SECRET_ACCESS_KEY,
  },
  forcePathStyle: env.S3_FORCE_PATH_STYLE,
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});

async function ensureBucketExists() {
  try {
    await s3Config.send(new HeadBucketCommand({ Bucket: env.S3_BUCKET }));
    console.log(`Bucket "${env.S3_BUCKET}" already exists`);
  } catch {
    await s3Config.send(new CreateBucketCommand({ Bucket: env.S3_BUCKET }));
    console.log(`Bucket "${env.S3_BUCKET}" created`);
  }
}

module.exports = { s3Config, ensureBucketExists };
