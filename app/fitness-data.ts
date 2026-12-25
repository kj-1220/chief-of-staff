export type Exercise={id:string;exercise:string;sets:string;reps:string;rest:string;weight:string};
export type Workout={name:string;exercises:Exercise[]};
// Only replacements need an explicit weight ID. Preserve existing keys on every other row.
type Entry=[string,number,string,number,string?];
function workout(name:string,rows:Entry[]):Workout{return {name,exercises:rows.map(([exercise,sets,reps,rest,key],i)=>({id:key ?? `exercise-${i+1}`,exercise,sets:String(sets),reps,rest:String(rest),weight:''}))}}
const yoga:Workout={name:'Yoga',exercises:[]};
export const programs:Record<string,Workout[]>={
 'fitness-2':[
 workout('Push A',[['Bench Press',4,'8-10',90],['Shoulder Press',4,'8-10',90],['Incline Press',4,'10-12',70],['Cable Lateral Raise',4,'12-15',70],['Rope Tricep Pushdown',4,'10-15',70],['Cable Crunch',4,'12-15',70]]),
 workout('Pull A',[['Lat Pulldown',4,'8-10',90],['Chest Supported Row',4,'8-10',90],['Reverse Fly',4,'12-15',70],['Incline Curl',4,'10-12',70],['Shrug',4,'10-15',70],['Cable Reverse Curl',4,'12-25',70]]),
 workout('Legs A',[['Leg Press',4,'8-12',90],['Deadlift',4,'8-10',90],['Leg Extension',4,'10-15',70],['Glute Bridge',4,'10-15',70],['Calf Raise',4,'12-15',70],['Cable Side Leg Raise',4,'12-15',70]]),
 workout('Push B',[['Incline Press',4,'8-10',90],['Shoulder Press',4,'8-10',90],['Cable Fly',4,'10-15',70],['Lateral Raise',4,'12-15',70],['Overhead Rope Extension',4,'10-15',70],['Reverse Crunch',4,'12-15',70]]),
 workout('Pull B',[['Chest Supported Row',4,'8-10',90],['Close Grip Lat Pulldown',4,'8-10',90],['Face Pull',4,'12-15',70],['Preacher Curl',4,'10-12',70],['Shrug',4,'10-15',70],['Hammer Curl',4,'10-12',70]]),
 workout('Legs B',[['High Squat',4,'8-12',90],['Glute Bridge',4,'8-12',90],['Glute Ham',4,'10-15',70],['Leg Extension',4,'12-15',70],['Calf Raise',4,'12-15',70],['Cable Side Leg Raise',4,'12-15',70]]),
 ...['Florida Push','Florida Pull','Florida Legs'].map(name => ({name, exercises: []}))],
 'fitness-3':[
 workout('Push A',[['Incline Press',3,'8-12',90],['Leg Press',3,'10-12',90],['Shoulder Press',3,'8-12',90],['Cable Fly',2,'12-15',60],['Cable Lateral Raise',3,'12-15',60],['Rope Tricep Pushdown',2,'10-15',60],['Calf Raise',2,'10-15',60],['Bosu Ball Crunch',2,'10-15',60]]),
 workout('Pull A',[['Deadlift',3,'8-12',90],['Lat Pulldown',3,'8-12',90],['Chest Supported Row',3,'8-12',90],['Glute Bridge',2,'10-15',90],['Delt Fly',3,'12-15',60],['Incline Curl',2,'10-15',60],['Cable Crunch',2,'10-15',60],['Single-Arm Lat Pulldown',2,'10-12',90,'single-arm-lat']]),
 workout('Push B',[['High Squat',3,'8-12',90],['Bench Press',3,'8-12',90],['Single Arm Shoulder Press',2,'10-12',60],['Low to High Cable Fly',2,'12-15',60],['Lateral Raise',3,'12-15',60],['Overhead Tricep Extension',2,'10-15',60],['Calf Raise',2,'10-15',60],['Reverse Crunch',3,'8-12',90]]),
 workout('Pull B',[['Glute Ham',3,'10-15',90],['Neutral Grip Lat Pulldown',3,'8-12',90],['One Arm Row',3,'8-12',90],['Straight Leg Deadlift',2,'10-15',90],['Rear Delt Cable Fly',3,'12-15',60],['Hammer Curl',2,'10-15',60],['Knee Raise',2,'10-15',60],['Reverse-Grip Lat Pulldown',2,'10-12',90,'reverse-grip-lat']]),
 yoga],
 'fitness-5':[
 workout('Chest',[['Incline Press',4,'8-12',90],['Bench Press',3,'8-12',90],['Cable Fly',3,'12-15',60],['Cable Lateral Raise',2,'10-15',60],['Lateral Raise',3,'12-20',60]]),
 workout('Back',[['Lat Pulldown',4,'8-12',90],['Chest Supported Row',4,'8-12',90],['Single-Arm Lat Pulldown',3,'10-12',90,'single-arm-lat'],['Reverse Fly',3,'12-20',60],['Reverse Crunch',3,'10-15',90]]),
 workout('Legs',[['Leg Press',4,'8-12',90],['Deadlift',3,'8-12',90],['Glute Bridge',3,'10-15',90],['Leg Extension',3,'10-15',75],['Calf Raise',3,'10-15',75]]),
 workout('Shoulders',[['Shoulder Press',3,'8-12',90],['Incline Press',3,'8-12',90],['Cable Lateral Raise',4,'12-20',60],['Low to High Cable Fly',3,'12-15',60],['Rear Delt Cable Fly',2,'15-20',60]]),
 workout('Vanity Pump',[['Cable Curl',3,'10-15',60],['Rope Tricep Pressdown',3,'10-15',60],['Incline Curl',3,'10-15',60],['Overhead Cable Extension',3,'10-15',60],['Straight Arm Cable Pulldown',3,'12-15',60],['Neutral Grip Pulldown',2,'12-15',60],['Cable Forearm Curl',2,'10-15',60],['Cable Crunch',3,'10-15',60],['Knee Raise',3,'10-15',90],['Seated Cable Row',3,'10-12',90,'seated-cable-row']]),
 yoga],
 'fitness-6':[
 workout('Chest',[['Incline Press',4,'6-10',90],['Bench Press',3,'8-12',90],['Cable Fly',3,'10-15',60],['Cable Lateral Raise',4,'12-20',60],['Lateral Raise',2,'15-20',60],['Bosu Ball Crunch',3,'10-15',60]]),
 workout('Back',[['Straight Arm Cable Pulldown',4,'10-12',90,'straight-arm-cable'],['Lat Pulldown',4,'8-12',90],['One Arm Row',4,'8-12',60],['Supine Grip Row',3,'10-15',60],['Rear Delt Fly',4,'12-20',60],['Reverse Crunch',3,'10-15',90]]),
 workout('Legs',[['High Squat',4,'8-12',90],['Deadlift',3,'8-12',90],['Glute Bridge',3,'8-12',90],['Leg Extension',3,'10-15',60],['Calf Raise',3,'10-15',60],['Leg Raise',3,'10-15',90]]),
 workout('Shoulders',[['Shoulder Press',3,'8-12',90],['Incline Press',3,'8-12',90],['Cable Lateral Raise',4,'12-20',60],['Low to High Cable Fly',3,'10-15',60],['Rear Delt Fly',2,'15-20',60],['Cable Crunch',3,'10-15',60]]),
 workout('Arms',[['Neutral Grip Lat Pulldown',4,'8-12',90,'neutral-grip-lat'],['EZ Bar Cable Curl',3,'10-15',60],['Overhead Tricep Extension',3,'10-15',60],['Hammer Curl',3,'12-15',60],['Rope Pushdown',3,'12-15',60],['Hammer Forearm Curl',2,'10-15',60]]),
 yoga]
};
