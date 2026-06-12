const mongoose=require('mongoose');

const ProductSchema =new mongoose.Schema({
    name:{type:String,required:true},
    title:{type:String,required:true},
    category:{type:String,required:true},
    imageUrl:{type:[String],required:true},
    discountPrice:{type:Number,required:true},
    sizes:{
        type:[
            {
                size: {
              type:String,
              required:true
            },
            isAvailable:{
                type:Boolean,
                default:true
            }
        }
        ]
    },
     price:{type:Number,required:true},
    description:{type:String,required:true},
    brand:{
        type:String
    },
    stock: {
      type: Number,
      default: 0,
    },

    colors: [
      {
        type: String,
      },
    ],
    
},{timestamps:true});

module.exports=mongoose.model("Product",ProductSchema);
