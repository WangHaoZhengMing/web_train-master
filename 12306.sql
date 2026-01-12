--
-- PostgreSQL database dump
--

\restrict YEVea3zKU60iNi5jGIWf019kAk1FJ5qDm6naXnyjkAmIA7YgbEPIZdgVSQiSgFr

-- Dumped from database version 18.1
-- Dumped by pg_dump version 18.1

-- Started on 2026-01-12 11:33:36

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 4 (class 2615 OID 2200)
-- Name: public; Type: SCHEMA; Schema: -; Owner: pg_database_owner
--

CREATE SCHEMA public;


ALTER SCHEMA public OWNER TO pg_database_owner;

--
-- TOC entry 5147 (class 0 OID 0)
-- Dependencies: 4
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: pg_database_owner
--

COMMENT ON SCHEMA public IS 'standard public schema';


--
-- TOC entry 256 (class 1255 OID 16575)
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$;


ALTER FUNCTION public.update_updated_at_column() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 243 (class 1259 OID 16969)
-- Name: cities; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cities (
    id integer NOT NULL,
    city_name character varying(50) NOT NULL,
    city_code character varying(50) NOT NULL
);


ALTER TABLE public.cities OWNER TO postgres;

--
-- TOC entry 5148 (class 0 OID 0)
-- Dependencies: 243
-- Name: TABLE cities; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.cities IS '城市表';


--
-- TOC entry 5149 (class 0 OID 0)
-- Dependencies: 243
-- Name: COLUMN cities.city_name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.cities.city_name IS '城市名称，如：北京';


--
-- TOC entry 5150 (class 0 OID 0)
-- Dependencies: 243
-- Name: COLUMN cities.city_code; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.cities.city_code IS '拼音/代码，如：beijing';


--
-- TOC entry 242 (class 1259 OID 16968)
-- Name: cities_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.cities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cities_id_seq OWNER TO postgres;

--
-- TOC entry 5151 (class 0 OID 0)
-- Dependencies: 242
-- Name: cities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.cities_id_seq OWNED BY public.cities.id;


--
-- TOC entry 251 (class 1259 OID 17033)
-- Name: daily_train_tickets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.daily_train_tickets (
    id bigint NOT NULL,
    date date NOT NULL,
    train_code character varying(20) NOT NULL,
    start_station_id integer NOT NULL,
    end_station_id integer NOT NULL,
    start_time timestamp without time zone NOT NULL,
    end_time timestamp without time zone NOT NULL,
    seat_type character varying(20) DEFAULT '二等座'::character varying,
    total_inventory integer NOT NULL,
    remaining_inventory integer NOT NULL,
    CONSTRAINT check_inventory_positive CHECK ((remaining_inventory >= 0))
);


ALTER TABLE public.daily_train_tickets OWNER TO postgres;

--
-- TOC entry 5152 (class 0 OID 0)
-- Dependencies: 251
-- Name: TABLE daily_train_tickets; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.daily_train_tickets IS '每日库存表';


--
-- TOC entry 250 (class 1259 OID 17032)
-- Name: daily_train_tickets_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.daily_train_tickets_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.daily_train_tickets_id_seq OWNER TO postgres;

--
-- TOC entry 5153 (class 0 OID 0)
-- Dependencies: 250
-- Name: daily_train_tickets_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.daily_train_tickets_id_seq OWNED BY public.daily_train_tickets.id;


--
-- TOC entry 255 (class 1259 OID 17068)
-- Name: orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orders (
    id bigint NOT NULL,
    user_id bigint NOT NULL,
    seat_number character varying(10),
    status smallint DEFAULT 0,
    create_time timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    train_code character varying(20) DEFAULT ''::character varying NOT NULL,
    date date DEFAULT CURRENT_DATE NOT NULL,
    start_station_name character varying(50) DEFAULT ''::character varying NOT NULL,
    end_station_name character varying(50) DEFAULT ''::character varying NOT NULL
);


ALTER TABLE public.orders OWNER TO postgres;

--
-- TOC entry 5154 (class 0 OID 0)
-- Dependencies: 255
-- Name: TABLE orders; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.orders IS '订单表';


--
-- TOC entry 254 (class 1259 OID 17067)
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.orders_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.orders_id_seq OWNER TO postgres;

--
-- TOC entry 5155 (class 0 OID 0)
-- Dependencies: 254
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- TOC entry 245 (class 1259 OID 16981)
-- Name: stations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.stations (
    id integer NOT NULL,
    city_id integer NOT NULL,
    station_name character varying(50) NOT NULL
);


ALTER TABLE public.stations OWNER TO postgres;

--
-- TOC entry 5156 (class 0 OID 0)
-- Dependencies: 245
-- Name: TABLE stations; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.stations IS '车站表';


--
-- TOC entry 5157 (class 0 OID 0)
-- Dependencies: 245
-- Name: COLUMN stations.city_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.stations.city_id IS '所属城市ID';


--
-- TOC entry 244 (class 1259 OID 16980)
-- Name: stations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.stations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.stations_id_seq OWNER TO postgres;

--
-- TOC entry 5158 (class 0 OID 0)
-- Dependencies: 244
-- Name: stations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.stations_id_seq OWNED BY public.stations.id;


--
-- TOC entry 249 (class 1259 OID 17011)
-- Name: train_stations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.train_stations (
    id integer NOT NULL,
    train_id integer NOT NULL,
    station_id integer NOT NULL,
    station_index integer NOT NULL,
    arrival_time time without time zone,
    departure_time time without time zone
);


ALTER TABLE public.train_stations OWNER TO postgres;

--
-- TOC entry 5159 (class 0 OID 0)
-- Dependencies: 249
-- Name: TABLE train_stations; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.train_stations IS '车次经停站点表';


--
-- TOC entry 248 (class 1259 OID 17010)
-- Name: train_stations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.train_stations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.train_stations_id_seq OWNER TO postgres;

--
-- TOC entry 5160 (class 0 OID 0)
-- Dependencies: 248
-- Name: train_stations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.train_stations_id_seq OWNED BY public.train_stations.id;


--
-- TOC entry 247 (class 1259 OID 16998)
-- Name: trains; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.trains (
    id integer NOT NULL,
    train_code character varying(20) NOT NULL,
    train_type smallint DEFAULT 1,
    total_seats integer NOT NULL
);


ALTER TABLE public.trains OWNER TO postgres;

--
-- TOC entry 5161 (class 0 OID 0)
-- Dependencies: 247
-- Name: TABLE trains; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.trains IS '车次表';


--
-- TOC entry 246 (class 1259 OID 16997)
-- Name: trains_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.trains_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.trains_id_seq OWNER TO postgres;

--
-- TOC entry 5162 (class 0 OID 0)
-- Dependencies: 246
-- Name: trains_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.trains_id_seq OWNED BY public.trains.id;


--
-- TOC entry 253 (class 1259 OID 17052)
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id bigint NOT NULL,
    username character varying(50) NOT NULL,
    password_hash character varying(100) NOT NULL,
    id_card character varying(18) NOT NULL,
    phone character varying(20) DEFAULT NULL::character varying
);


ALTER TABLE public.users OWNER TO postgres;

--
-- TOC entry 5163 (class 0 OID 0)
-- Dependencies: 253
-- Name: TABLE users; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.users IS '用户表';


--
-- TOC entry 252 (class 1259 OID 17051)
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- TOC entry 5164 (class 0 OID 0)
-- Dependencies: 252
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- TOC entry 4933 (class 2604 OID 16972)
-- Name: cities id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cities ALTER COLUMN id SET DEFAULT nextval('public.cities_id_seq'::regclass);


--
-- TOC entry 4938 (class 2604 OID 17036)
-- Name: daily_train_tickets id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.daily_train_tickets ALTER COLUMN id SET DEFAULT nextval('public.daily_train_tickets_id_seq'::regclass);


--
-- TOC entry 4942 (class 2604 OID 17071)
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- TOC entry 4934 (class 2604 OID 16984)
-- Name: stations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stations ALTER COLUMN id SET DEFAULT nextval('public.stations_id_seq'::regclass);


--
-- TOC entry 4937 (class 2604 OID 17014)
-- Name: train_stations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.train_stations ALTER COLUMN id SET DEFAULT nextval('public.train_stations_id_seq'::regclass);


--
-- TOC entry 4935 (class 2604 OID 17001)
-- Name: trains id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.trains ALTER COLUMN id SET DEFAULT nextval('public.trains_id_seq'::regclass);


--
-- TOC entry 4940 (class 2604 OID 17055)
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- TOC entry 5129 (class 0 OID 16969)
-- Dependencies: 243
-- Data for Name: cities; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cities (id, city_name, city_code) FROM stdin;
1	北京	beijing
2	上海	shanghai
3	南京	nanjing
\.


--
-- TOC entry 5137 (class 0 OID 17033)
-- Dependencies: 251
-- Data for Name: daily_train_tickets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.daily_train_tickets (id, date, train_code, start_station_id, end_station_id, start_time, end_time, seat_type, total_inventory, remaining_inventory) FROM stdin;
1	2026-01-09	G101	1	3	2026-01-09 08:00:00	2026-01-09 13:00:00	二等座	100	99
2	2026-01-09	G101	1	2	2026-01-09 08:00:00	2026-01-09 11:30:00	二等座	100	47
3	2026-01-09	G101	2	3	2026-01-09 11:40:00	2026-01-09 13:00:00	二等座	100	77
\.


--
-- TOC entry 5141 (class 0 OID 17068)
-- Dependencies: 255
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (id, user_id, seat_number, status, create_time, train_code, date, start_station_name, end_station_name) FROM stdin;
2	1	21A	0	2026-01-09 09:18:13.149194	G101	2026-01-09	南京南	上海虹桥
3	1	51A	0	2026-01-09 09:18:57.229958	G101	2026-01-09	北京南	南京南
4	1	52A	0	2026-01-09 09:19:19.608948	G101	2026-01-09	北京南	南京南
5	1	22A	0	2026-01-09 09:20:07.279017	G101	2026-01-09	南京南	上海虹桥
6	3	53A	0	2026-01-11 09:48:54.439034	G101	2026-01-09	北京南	上海虹桥
7	3	54A	1	2026-01-11 14:28:25.870151	G101	2026-01-09	北京南	上海虹桥
\.


--
-- TOC entry 5131 (class 0 OID 16981)
-- Dependencies: 245
-- Data for Name: stations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.stations (id, city_id, station_name) FROM stdin;
1	1	北京南
2	3	南京南
3	2	上海虹桥
\.


--
-- TOC entry 5135 (class 0 OID 17011)
-- Dependencies: 249
-- Data for Name: train_stations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.train_stations (id, train_id, station_id, station_index, arrival_time, departure_time) FROM stdin;
1	1	1	1	08:00:00	08:00:00
2	1	2	2	11:30:00	11:40:00
3	1	3	3	13:00:00	13:00:00
4	3	1	0	11:00:00	11:30:00
5	3	3	1	12:00:00	13:00:00
\.


--
-- TOC entry 5133 (class 0 OID 16998)
-- Dependencies: 247
-- Data for Name: trains; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.trains (id, train_code, train_type, total_seats) FROM stdin;
1	G101	1	100
2	K505	0	200
3	G111	2	300
\.


--
-- TOC entry 5139 (class 0 OID 17052)
-- Dependencies: 253
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, username, password_hash, id_card, phone) FROM stdin;
1	test_user	hashed_password_123	110101199001011234	13800000001
2	admin	hashed_password_admin	110101199001018888	13800000002
3	王浩然	$2b$12$kBIB8xOzsEGN7G3jNSnAJ.ddIf0YsUvkhIddZLx3kqmV9aYeGvzt2	411381200511737723	11234112345
\.


--
-- TOC entry 5165 (class 0 OID 0)
-- Dependencies: 242
-- Name: cities_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.cities_id_seq', 3, true);


--
-- TOC entry 5166 (class 0 OID 0)
-- Dependencies: 250
-- Name: daily_train_tickets_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.daily_train_tickets_id_seq', 3, true);


--
-- TOC entry 5167 (class 0 OID 0)
-- Dependencies: 254
-- Name: orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.orders_id_seq', 7, true);


--
-- TOC entry 5168 (class 0 OID 0)
-- Dependencies: 244
-- Name: stations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.stations_id_seq', 3, true);


--
-- TOC entry 5169 (class 0 OID 0)
-- Dependencies: 248
-- Name: train_stations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.train_stations_id_seq', 5, true);


--
-- TOC entry 5170 (class 0 OID 0)
-- Dependencies: 246
-- Name: trains_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.trains_id_seq', 3, true);


--
-- TOC entry 5171 (class 0 OID 0)
-- Dependencies: 252
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 3, true);


--
-- TOC entry 4951 (class 2606 OID 16977)
-- Name: cities cities_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cities
    ADD CONSTRAINT cities_pkey PRIMARY KEY (id);


--
-- TOC entry 4966 (class 2606 OID 17049)
-- Name: daily_train_tickets daily_train_tickets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.daily_train_tickets
    ADD CONSTRAINT daily_train_tickets_pkey PRIMARY KEY (id);


--
-- TOC entry 4976 (class 2606 OID 17078)
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- TOC entry 4955 (class 2606 OID 16989)
-- Name: stations stations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stations
    ADD CONSTRAINT stations_pkey PRIMARY KEY (id);


--
-- TOC entry 4964 (class 2606 OID 17020)
-- Name: train_stations train_stations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.train_stations
    ADD CONSTRAINT train_stations_pkey PRIMARY KEY (id);


--
-- TOC entry 4959 (class 2606 OID 17007)
-- Name: trains trains_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.trains
    ADD CONSTRAINT trains_pkey PRIMARY KEY (id);


--
-- TOC entry 4953 (class 2606 OID 16979)
-- Name: cities uk_city_code; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cities
    ADD CONSTRAINT uk_city_code UNIQUE (city_code);


--
-- TOC entry 4957 (class 2606 OID 16991)
-- Name: stations uk_station_name; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stations
    ADD CONSTRAINT uk_station_name UNIQUE (station_name);


--
-- TOC entry 4961 (class 2606 OID 17009)
-- Name: trains uk_train_code; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.trains
    ADD CONSTRAINT uk_train_code UNIQUE (train_code);


--
-- TOC entry 4969 (class 2606 OID 17066)
-- Name: users uk_users_id_card; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT uk_users_id_card UNIQUE (id_card);


--
-- TOC entry 4971 (class 2606 OID 17064)
-- Name: users uk_users_username; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT uk_users_username UNIQUE (username);


--
-- TOC entry 4973 (class 2606 OID 17062)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- TOC entry 4974 (class 1259 OID 17084)
-- Name: idx_orders_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_user ON public.orders USING btree (user_id);


--
-- TOC entry 4967 (class 1259 OID 17050)
-- Name: idx_query; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_query ON public.daily_train_tickets USING btree (date, start_station_id, end_station_id);


--
-- TOC entry 4962 (class 1259 OID 17031)
-- Name: idx_train_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_train_index ON public.train_stations USING btree (train_id, station_index);


--
-- TOC entry 4980 (class 2606 OID 17079)
-- Name: orders fk_orders_user; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- TOC entry 4977 (class 2606 OID 16992)
-- Name: stations fk_stations_city; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stations
    ADD CONSTRAINT fk_stations_city FOREIGN KEY (city_id) REFERENCES public.cities(id);


--
-- TOC entry 4978 (class 2606 OID 17026)
-- Name: train_stations fk_ts_station; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.train_stations
    ADD CONSTRAINT fk_ts_station FOREIGN KEY (station_id) REFERENCES public.stations(id);


--
-- TOC entry 4979 (class 2606 OID 17021)
-- Name: train_stations fk_ts_train; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.train_stations
    ADD CONSTRAINT fk_ts_train FOREIGN KEY (train_id) REFERENCES public.trains(id);


-- Completed on 2026-01-12 11:33:37

--
-- PostgreSQL database dump complete
--

\unrestrict YEVea3zKU60iNi5jGIWf019kAk1FJ5qDm6naXnyjkAmIA7YgbEPIZdgVSQiSgFr

