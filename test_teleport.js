function main(c)
{
    var player = c.getPlayer();
    var name = player.getName();

 

    // Проверка есть ли игрок в списке
  

    // Координаты телепорта
    var x = -8.5;   
    var y = 28;
    var z = 20;

    // Телепорт
    player.setPosition(x, y, z);

//    player.send("§aТелепорт выполнен! 0_0");
}