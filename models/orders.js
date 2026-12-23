import mongoose from "mongoose";


const OrderSchema = new mongoose.Schema({
    customer: {
        type: String,
        required: true,
        trim: true
    },
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Produit',
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    status: {
        type: String,
        enum: ["pending", "validated", "cancelled"],
        default: "pending"
    },
    orderDate: {
        type: Date,
        default: Date.now
    }
});

const Orders = mongoose.model('Orders', OrderSchema);
export default Orders;