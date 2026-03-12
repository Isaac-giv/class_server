/**
 * Board Member Mongoose Model
 * Represents a board member in the Code Campus organization
 */

const mongoose = require('mongoose');

const boardMemberSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  position: {
    type: String,
    required: [true, 'Position is required'],
    trim: true,
    enum: {
      values: ['Chairperson', 'Vice Chair', 'Treasurer', 'Secretary', 'Board Member', 'Advisory Member'],
      message: '{VALUE} is not a valid position'
    }
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    trim: true,
    enum: {
      values: ['Executive', 'Academic Affairs', 'Student Success', 'Finance', 'Industry Relations', 'Operations', 'Technology'],
      message: '{VALUE} is not a valid department'
    }
  },
  joinDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['active', 'pending', 'evaluated', 'inactive'],
    default: 'active'
  },
  bio: {
    type: String,
    trim: true,
    maxlength: [500, 'Bio cannot exceed 500 characters']
  },
  phone: {
    type: String,
    trim: true
  },
  avatar: {
    type: String,
    default: null
  },
  overallScore: {
    type: Number,
    min: 0,
    max: 100,
    default: null
  },
  evaluationCount: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for member's evaluations
boardMemberSchema.virtual('evaluations', {
  ref: 'Evaluation',
  localField: '_id',
  foreignField: 'memberId'
});

// Index for common queries
boardMemberSchema.index({ status: 1 });
boardMemberSchema.index({ department: 1 });
boardMemberSchema.index({ email: 1 });
boardMemberSchema.index({ isActive: 1 });

// Pre-save middleware to ensure data consistency
boardMemberSchema.pre('save', function(next) {
  // Update status based on evaluation count
  if (this.evaluationCount > 0) {
    this.status = 'evaluated';
  }
  next();
});

// Instance method to calculate overall score from evaluations
boardMemberSchema.methods.calculateOverallScore = async function() {
  const evaluations = await mongoose.model('Evaluation').find({ 
    memberId: this._id, 
    isDraft: false 
  });
  
  if (evaluations.length === 0) {
    this.overallScore = null;
    this.evaluationCount = 0;
    this.status = 'active';
  } else {
    const totalScore = evaluations.reduce((sum, evaluation) => sum + evaluation.overallScore, 0);
    this.overallScore = Math.round(totalScore / evaluations.length);
    this.evaluationCount = evaluations.length;
    this.status = 'evaluated';
  }
  
  return this.save();
};

// Static method to get statistics
boardMemberSchema.statics.getStats = async function() {
  const stats = await this.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        evaluated: {
          $sum: { $cond: [{ $eq: ['$status', 'evaluated'] }, 1, 0] }
        },
        pending: {
          $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
        },
        active: {
          $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
        },
        avgScore: { $avg: '$overallScore' }
      }
    }
  ]);
  
  return stats[0] || { total: 0, evaluated: 0, pending: 0, active: 0, avgScore: 0 };
};

// Static method to get department breakdown
boardMemberSchema.statics.getDepartmentStats = async function() {
  return await this.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: '$department',
        count: { $sum: 1 },
        evaluated: {
          $sum: { $cond: [{ $eq: ['$status', 'evaluated'] }, 1, 0] }
        },
        avgScore: { $avg: '$overallScore' }
      }
    },
    { $sort: { _id: 1 } }
  ]);
};

const BoardMember = mongoose.model('BoardMember', boardMemberSchema);

module.exports = BoardMember;
