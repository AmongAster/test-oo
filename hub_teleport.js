function main(c)
{
    var player = c.getPlayer();
    var name = player.getName();

    // Вайтлист игроков


    // Координаты телепорта
    var x = -9.9;   
    var y = 22;
    var z = 26;

    // Телепорт
    player.setPosition(x, y, z);

 //   player.send("§aТелепорт выполнен! 0_0");
}