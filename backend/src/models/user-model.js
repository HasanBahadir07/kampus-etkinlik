import mongoose from "mongoose";

// Kullanıcı dokümanı. Düz parola asla saklanmaz; sadece bcrypt hash'i.
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true, // aynı e-postayla iki hesap olmasın
      lowercase: true, // "Ayse@X.com" = "ayse@x.com"
      trim: true,
    },
    passwordHash: { type: String, required: true },
  },
  {
    timestamps: true, // createdAt, updatedAt
    // res.json(user) çağrıldığında hash ve __v hiçbir yanıta sızmasın
    toJSON: {
      transform: (doc, ret) => {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  },
);

const User = mongoose.model("User", userSchema);

export default User;
