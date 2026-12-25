let car = {
    name : "marcedise",
    color : "red"
}

let obj = new Object();

obj.name = "aulto"
obj.prize = 20000

console.log(car);
console.log(obj);

function carcons(brand , model ,year){
    this.brand = brand;
    this.model = model;
    this.year = year;
}

let car1 = new carcons("marcedise" , "c200" , 2020, "red");
car1.color = "red"
console.log(car1);

let car2 = new carcons("aulto" , "c300" , 2021, "blue");
car2.price = 30000
console.log(car2);
console.log(car2);

let person = {
    greet : function(){
        console.log("hello");
    }
}

let student  = Object.create(person);
console.log(person)
console.log(student)

person.greet();
student.greet();

person.abc =  "this is a new property"
console.log(person)
console.log(student)
student.name = "Alabhya"
console.log(person)
console.log(student) 


let book = new Object();
book.title = "The Great Gatsby";
book.pric = 20;
book.getSumery = function(){
    console.log(`${this.title} costs ${this.pric}`);
}

console.log(book);