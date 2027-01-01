
<!-- === BEGIN HEADER === -->
<!DOCTYPE html>
<!--[if IE 8]> <html lang="en" class="ie8"> <![endif]-->
<!--[if IE 9]> <html lang="en" class="ie9"> <![endif]-->
<!--[if !IE]><!--> <html lang="en"> <!--<![endif]-->
<head><meta http-equiv="Content-Type" content="text/html; charset=windows-1252">
  <!-- Title -->
  <title>Change of the Equilibrium Position of a Pivoted Wooden Strip When a Horizontal Force is Applied</title>
  <meta name="description" content="Derivation for an A Level Physics practical: how a horizontal force changes the equilibrium position of a pivoted wooden strip.">
  <link rel="canonical" href="https://phymath.com/Change%20of%20the%20Equilibrium%20Position%20of%20a%20Pivoted%20Wooden%20Strip%20When%20a%20Horizontal%20Force%20is%20Applied.php">
  <!-- Meta -->
  
  <meta name="author" content="Elijah Wong">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"/>
  <!-- Favicon -->
  <link href="favicon.html" rel="shortcut icon">
  <!-- Bootstrap Core CSS -->
  <link rel="stylesheet" href="https://phymath.com/assets/css/bootstrap.css" rel="stylesheet">
  <!-- Template CSS -->
  <link rel="stylesheet" href="https://phymath.com/assets/css/animate.css" rel="stylesheet">
  <link rel="stylesheet" href="https://phymath.com/assets/css/font-awesome.css" rel="stylesheet">
  <link rel="stylesheet" href="https://phymath.com/assets/css/nexus.css" rel="stylesheet">
  <link rel="stylesheet" href="https://phymath.com/assets/css/responsive.css" rel="stylesheet">
  <link rel="stylesheet" href="https://phymath.com/assets/css/custom.css" rel="stylesheet">
  <!-- Google Fonts-->
  <link href="https://fonts.googleapis.com/css?family=Lato:400,300" rel="stylesheet" type="text/css">
  <link href="https://fonts.googleapis.com/css?family=Open+Sans:400,300" rel="stylesheet" type="text/css">
</head>
<body>
  <?php include("header_2018.html") ;?>
    <!-- === END HEADER === -->
    <!-- === BEGIN CONTENT === -->
    <div id="content" class="container">
      <div class="row margin-vert-30">
        <!-- Side Column -->
            <?php include("/home/sciwalker/public_html/sidebar_2018.html") ;?>
          <!-- End Side Column -->
          <!-- Main Column -->
          <div class="col-md-9">
            <!-- Main Content -->
<header><script type="text/x-mathjax-config">
  MathJax.Hub.Config({
    tex2jax: {
      inlineMath: [ ['$','$'], ["\\(","\\)"] ],
      processEscapes: true
    }
  });
  </script><script type="text/javascript" src="/MathJax/MathJax.js?config=TeX-AMS-MML_HTMLorMML"></script> 

</header>
<h1>Change of the Equilibrium Position of a Pivoted Wooden Strip</h1>
<p>
Let's explore the significance and applications of this experiment in real-life scenarios related to the concept of torque, which plays a crucial role in rotational motion, stability, and balance of objects. Understanding torque is essential for advanced applications in modern machines and technology. It plays a crucial role in robotics and robotic arms, industrial machinery like CNC mills and lathes, electric vehicles (EVs), wind turbines, aerospace engineering for aircraft control surfaces, 3D printing, robotics exoskeletons, space exploration, CNC machining, and electric power generation in turbines and generators. Precise control of torque allows for precise movements, efficient power generation, stable flight, accurate manufacturing, and enhanced performance, pushing the boundaries of technology and innovation.
</p>
<p>
Now, let's discuss the need to derive the formula and its benefits in understanding how the horizontal force F (caused by the weight) depends on the variables m, g, L, and d. By deriving the formula, we can observe the relationship between the force (mg) and these variables, and how changing any of them affects the force F. For instance, we can notice that (mg)^2 is directly proportional to W^2 and L^2. This means that increasing the mass (m) or the lever arm length (L) will result in a larger force (F), while increasing the distance (d) from the pivot point will lead to a smaller force (F).
</p>
<p>
Deriving the formula also serves another essential purpose: validating the experimental results. By comparing the measured force (F) with the calculated force (using the formula), we can verify the accuracy of our experiment. Additionally, this process of derivation helps us understand how to apply simple theorems like the principle of moments and Pythagoras theorem to arrive at an equation that represents the relationship between the variables.
</p>



Our next formula derivation is from a year 2011 question(<a href="https://drive.google.com/file/d/1ITF6eGt9szsUXpgDyOWc4f63b2BvP74n">9702_s11_qp_32.pdf</a>). The derivation of this example would again require the knowledge of moment (torque). Here is the excerpt of the diagram from the past year,
<br>
<a href="https://phymath.com/Fig-ruler.PNG"><img src="https://phymath.com/Fig-ruler.PNG" class="img" align="middle" /></a>
<br>
and the formula.
<br>
<a href="https://phymath.com/formula.PNG"><img src="https://phymath.com/formula.PNG" class="img" /></a>
<h2>Derivation</h2>
The wooden strip is held stationary by three forces, namely the weight of the wooden strip, the horizontal force acted by the string due to the slotted masses, and the contact force exerted by the nail at the top of the strip. There is a rotational equilibrium whereby all the moments exerted by the three forces were balanced in the anticlockwise and the clockwise directions.




To start with, we label the heights and lengths on the diagram as follows:
<br>
<a href="slanted-diagram.PNG"><img src="slanted-diagram.PNG" alt="" class="img"  /></a>
<br>
We denote the weight of the wooden strip as $W$, the horizontal force due to the wooden strip as $mg$, the horizontal distance between the centre of gravity of the wooden strip and the nail as $x_2$, the vertical height from the centre of gravity to the nail as $h'$, and the total height from the ground to the nail as $H$. After we have defined the symbols, let's write down the formula of the triangles as:
\begin{equation}
\sin \theta = \frac{x_2}{\frac{L}{2} }, \cos \theta =\frac{H-h}{l},
\end{equation}
where the angle $\theta$ is the angle made by the wooden strip to the horizontal.
We apply the principle of moment about the position of the nail,
\begin{equation}
mg \cos \theta \times l=W\sin \theta\times \frac{L}{2}----(1)
\end{equation}
rearrange the formulae of the triangles to obtain
\begin{equation}
\frac{L}{2}=\frac{x_2}{\sin \theta}----(2)
\end{equation}
and 

\begin{equation}
\cos \theta \times l= (H-h) ---- (3)
\end{equation}
Now, we apply the Pythagoras theorem to the second triangle:
\begin{equation}
(\frac{L}{2})^2=h^2+x_2^2
\end{equation}
\begin{equation}
(x_2)^2=(\frac{L}{2})^2-h'^2----(4)
\end{equation}
Substitute equations (2) and (3) into equation (1):
\begin{aligned}
mg(H-h)&=W \sin\theta \times \frac{x_2}{\sin \theta}\\
mg(H-h)&=W\times x_2\\
(mg(H-h))^2&=W^2x^2_2 ----(5)
\end{aligned}
The two triangles are similar, so we can write their relations as
\begin{equation}
\frac{L/2}{h'}=\frac{l}{H-h}\Rightarrow \frac{L^2}{4l^2}(H-h)^2=h'^2 ----(6)
\end{equation}
Substitute (4) into (5):
\begin{equation}
m^2g^2(H-h)^2=W^2((\frac{L}{2})^2-h'^2)----(7)
\end{equation}
Substitute (6) into (7):
\begin{equation}
m^2g^2(H-h)^2=\frac{W^2L^2}{4}-W^2\frac{L^2}{4l^2}(H-h)^2
\end{equation}
Finally, by dividing both sides with (H-h)^2,
\begin{aligned}
m^2g^2&=\frac{W^2L^2}{4(H-h)^2}-W^2\frac{L^2}{4l^2}\\
\Rightarrow \frac{1}{(H-h)^2}&=\frac{4m^2}{M^2L^2}-\frac{1}{l^2}
\end{aligned}

So we have again derived the formula for another past year. Got question? Feel free to write your opinion at the column below for discussion.

<br>
In summary, this experiment on torque and force provides valuable insights into the fundamental concepts governing rotational motion, which has practical applications in various day-to-day activities and engineering endeavors. The derived formula allows us to analyze how different variables influence the force, enabling us to design and optimize machines and structures for efficient rotational motion. Moreover, the process of derivation aids in validating experimental findings and reinforces our understanding of basic theorems' applications in physics. 
  

            <!-- End Main Content -->
          </div>
          <!-- End Main Column -->
        </div>
      </div>
      <!-- === END CONTENT === -->
<?php include("footer_2018.html") ?>

  <!-- JS -->
  <script type="text/javascript" src="/home/sciwalker/assets/js/jquery.min.js" type="text/javascript"></script>
  <script type="text/javascript" src="/home/sciwalker/assets/js/bootstrap.min.js" type="text/javascript"></script>
  <script type="text/javascript" src="/home/sciwalker/assets/js/scripts.js"></script>
  <!-- Isotope - Portfolio Sorting -->
  <script type="text/javascript" src="/home/sciwalker/assets/js/jquery.isotope.js" type="text/javascript"></script>
  <!-- Mobile Menu - Slicknav -->
  <script type="text/javascript" src="/home/sciwalker/assets/js/jquery.slicknav.js" type="text/javascript"></script>
  <!-- Animate on Scroll-->
  <script type="text/javascript" src="/home/sciwalker/assets/js/jquery.visible.js" charset="utf-8"></script>
  <!-- Slimbox2-->
  <script type="text/javascript" src="/home/sciwalker/assets/js/slimbox2.js" charset="utf-8"></script>
  <!-- Modernizr -->
  <script src="/home/sciwalker/assets/js/modernizr.custom.js" type="text/javascript"></script>
  <!-- End JS -->
</body>
</html>
<!-- === END FOOTER === -->